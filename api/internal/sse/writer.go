package sse

import (
	"encoding/json"
	"fmt"
	"net/http"
)

type Writer struct {
	w       http.ResponseWriter
	flusher http.Flusher
}

func NewWriter(w http.ResponseWriter) (*Writer, error) {
	flusher, ok := w.(http.Flusher)
	if !ok {
		return nil, fmt.Errorf("streaming not supported")
	}
	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")
	return &Writer{w: w, flusher: flusher}, nil
}

func (s *Writer) WriteEvent(eventType string, data interface{}) error {
	jsonData, err := json.Marshal(data)
	if err != nil {
		return err
	}
	if eventType != "" {
		_, err = fmt.Fprintf(s.w, "event: %s\ndata: %s\n\n", eventType, jsonData)
	} else {
		_, err = fmt.Fprintf(s.w, "data: %s\n\n", jsonData)
	}
	if err != nil {
		return err
	}
	s.flusher.Flush()
	return nil
}

func (s *Writer) WriteError(msg string) error {
	return s.WriteEvent("error", map[string]string{"message": msg})
}

func (s *Writer) WriteDone(summary string) error {
	return s.WriteEvent("done", map[string]string{"summary": summary})
}
