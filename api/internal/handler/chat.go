package handler

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"sync"
	"sync/atomic"
	"time"

	"github.com/gitlawb/zero-gui/api/internal/sse"
	"github.com/gitlawb/zero-gui/api/internal/zero"
)

var turnCounter atomic.Int64

type StreamState struct {
	Cancel context.CancelFunc
	Events chan zero.ZeroEvent
	Err    chan error
	Done   chan struct{}
}

type ChatHandler struct {
	ZeroBin     string
	ZeroDataDir string
	Streams     map[string]*StreamState
	StreamsMu   sync.Mutex
}

func NewChatHandler(zeroBin, zeroDataDir string) *ChatHandler {
	return &ChatHandler{
		ZeroBin:     zeroBin,
		ZeroDataDir: zeroDataDir,
		Streams:     make(map[string]*StreamState),
	}
}

func (h *ChatHandler) Start(w http.ResponseWriter, r *http.Request) {
	var req struct {
		SessionID string        `json:"session_id"`
		Messages  []interface{} `json:"messages"`
		Model     string        `json:"model"`
		Provider  string        `json:"provider"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, `{"error":"invalid request"}`, http.StatusBadRequest)
		return
	}
	if len(req.Messages) == 0 {
		http.Error(w, `{"error":"no messages"}`, http.StatusBadRequest)
		return
	}

	lastMsg := req.Messages[len(req.Messages)-1]
	var prompt string
	if m, ok := lastMsg.(map[string]interface{}); ok {
		if c, ok := m["content"].(string); ok {
			prompt = c
		}
	}
	if prompt == "" {
		http.Error(w, `{"error":"empty prompt"}`, http.StatusBadRequest)
		return
	}

	// Use a fresh session ID every turn to avoid resume issues
	sessionID := fmt.Sprintf("gui_%s_%d", time.Now().Format("20060102150405"), turnCounter.Add(1))

	ctx, cancel := context.WithCancel(context.Background())

	state := &StreamState{
		Cancel: cancel,
		Events: make(chan zero.ZeroEvent, 500),
		Err:    make(chan error, 1),
		Done:   make(chan struct{}),
	}

	h.StreamsMu.Lock()
	h.Streams[sessionID] = state
	h.StreamsMu.Unlock()

	executor := zero.NewExecutor()
	executor.Env = []string{"ZERO_DATA_DIR=" + h.ZeroDataDir}

	go func() {
		defer func() {
			close(state.Events)
			h.StreamsMu.Lock()
			delete(h.Streams, sessionID)
			h.StreamsMu.Unlock()
			close(state.Done)
		}()

		execArgs := []string{
			"--auto", "low",
			"--skip-permissions-unsafe",
			"--init-session-id", sessionID,
		}
		if req.Model != "" {
			execArgs = append(execArgs, "--model", req.Model)
		}
		if req.Provider != "" {
			execArgs = append(execArgs, "--provider", req.Provider)
		}
		execArgs = append(execArgs, prompt)

		if err := executor.Start(ctx, execArgs); err != nil {
			state.Err <- err
			return
		}

		events, errs := executor.Stream(ctx)
		for {
			select {
			case event, ok := <-events:
				if !ok {
					return
				}
				select {
				case state.Events <- event:
				case <-ctx.Done():
					return
				}
			case err := <-errs:
				if err != nil {
					state.Err <- err
				}
				return
			case <-ctx.Done():
				return
			}
		}
	}()

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{
		"session_id": sessionID,
		"stream_url": "/api/chat/" + sessionID + "/stream",
	})
}

func (h *ChatHandler) Stream(w http.ResponseWriter, r *http.Request) {
	sessionID := r.PathValue("session_id")
	if sessionID == "" {
		http.Error(w, `{"error":"missing session_id"}`, http.StatusBadRequest)
		return
	}

	h.StreamsMu.Lock()
	state, exists := h.Streams[sessionID]
	h.StreamsMu.Unlock()

	if !exists {
		http.Error(w, `{"error":"stream not found"}`, http.StatusNotFound)
		return
	}

	sseWriter, err := sse.NewWriter(w)
	if err != nil {
		http.Error(w, `{"error":"streaming not supported"}`, http.StatusInternalServerError)
		return
	}

	for {
		select {
		case event, ok := <-state.Events:
			if !ok {
				return
			}
			writeSSEEvent(sseWriter, event)
		case err := <-state.Err:
			sseWriter.WriteError(err.Error())
			return
		case <-r.Context().Done():
			state.Cancel()
			return
		case <-state.Done:
			return
		}
	}
}

func writeSSEEvent(w *sse.Writer, event zero.ZeroEvent) {
	switch event.Type {
	case "run_start":
		w.WriteEvent("run_start", map[string]interface{}{
			"session_id": event.SessionID,
			"model":      event.Model,
			"provider":   event.Provider,
		})
	case "text":
		w.WriteEvent("text", map[string]interface{}{
			"delta": event.Delta,
		})
	case "tool_call":
		argsMap := make(map[string]interface{})
		if len(event.Args) > 0 {
			json.Unmarshal(event.Args, &argsMap)
		}
		w.WriteEvent("tool_call", map[string]interface{}{
			"id":         event.ID,
			"tool":       event.Name,
			"name":       event.Name,
			"args":       argsMap,
			"sideEffect": event.SideEffect,
			"status":     "running",
		})
	case "tool_result":
		w.WriteEvent("tool_result", map[string]interface{}{
			"id":     event.ID,
			"name":   event.Name,
			"output": event.Output,
			"status": event.Status,
		})
	case "usage":
		w.WriteEvent("usage", map[string]interface{}{
			"promptTokens":     event.PromptTokens,
			"completionTokens": event.CompletionTokens,
			"totalTokens":     event.TotalTokens,
		})
	case "final":
		w.WriteEvent("message", map[string]interface{}{
			"role":    "assistant",
			"content": event.Text,
		})
	case "warning":
		w.WriteEvent("warning", map[string]interface{}{
			"message": event.Message,
		})
	case "run_end":
		w.WriteEvent("done", map[string]interface{}{
			"status": event.Status,
		})
	default:
		w.WriteEvent(event.Type, event)
	}
}

func (h *ChatHandler) Cancel(w http.ResponseWriter, r *http.Request) {
	sessionID := r.PathValue("session_id")
	if sessionID == "" {
		http.Error(w, `{"error":"missing session_id"}`, http.StatusBadRequest)
		return
	}

	h.StreamsMu.Lock()
	state, exists := h.Streams[sessionID]
	h.StreamsMu.Unlock()

	if !exists {
		http.Error(w, `{"error":"stream not found"}`, http.StatusNotFound)
		return
	}

	state.Cancel()
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{"status": "cancelled"})
}
