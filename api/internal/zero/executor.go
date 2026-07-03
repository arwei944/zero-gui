package zero

import (
	"bufio"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"os"
	"os/exec"
	"sync"
)

type Executor struct {
	cmd    *exec.Cmd
	stdin  io.WriteCloser
	stdout io.ReadCloser
	stderr io.ReadCloser
	mu     sync.Mutex
	Env    []string
}

func NewExecutor() *Executor {
	return &Executor{}
}

type ZeroEvent struct {
	Type             string          `json:"type"`
	RunID            string          `json:"runId,omitempty"`
	SchemaVersion    int             `json:"schemaVersion,omitempty"`
	SessionID        string          `json:"sessionId,omitempty"`
	Model            string          `json:"model,omitempty"`
	Provider         string          `json:"provider,omitempty"`
	Delta            string          `json:"delta,omitempty"`
	Text             string          `json:"text,omitempty"`
	Name             string          `json:"name,omitempty"`
	ID               string          `json:"id,omitempty"`
	Args             json.RawMessage `json:"args,omitempty"`
	SideEffect       string          `json:"sideEffect,omitempty"`
	Output           string          `json:"output,omitempty"`
	Status           string          `json:"status,omitempty"`
	Truncated        bool            `json:"truncated,omitempty"`
	Message          string          `json:"message,omitempty"`
	PromptTokens     int             `json:"promptTokens,omitempty"`
	CompletionTokens int             `json:"completionTokens,omitempty"`
	TotalTokens      int             `json:"totalTokens,omitempty"`
	ExitCode         int             `json:"exitCode,omitempty"`
}

func (e *Executor) Start(ctx context.Context, args []string) error {
	e.mu.Lock()
	defer e.mu.Unlock()

	zeroBin := "zero"
	cmdArgs := append([]string{"exec", "--output-format", "stream-json"}, args...)

	cmd := exec.CommandContext(ctx, zeroBin, cmdArgs...)
	cmd.Env = append(os.Environ(), "ZERO_NO_COLOR=1")
	cmd.Env = append(cmd.Env, e.Env...)

	stdin, err := cmd.StdinPipe()
	if err != nil {
		return fmt.Errorf("stdin pipe: %w", err)
	}

	stdout, err := cmd.StdoutPipe()
	if err != nil {
		return fmt.Errorf("stdout pipe: %w", err)
	}

	stderr, err := cmd.StderrPipe()
	if err != nil {
		return fmt.Errorf("stderr pipe: %w", err)
	}

	if err := cmd.Start(); err != nil {
		return fmt.Errorf("start zero exec: %w", err)
	}

	e.cmd = cmd
	e.stdin = stdin
	e.stdout = stdout
	e.stderr = stderr

	return nil
}

func (e *Executor) Stream(ctx context.Context) (<-chan ZeroEvent, <-chan error) {
	events := make(chan ZeroEvent, 100)
	errs := make(chan error, 1)

	go func() {
		defer close(events)
		defer close(errs)

		scanner := bufio.NewScanner(e.stdout)
		scanner.Buffer(make([]byte, 0, 64*1024), 1024*1024)

		for scanner.Scan() {
			line := scanner.Bytes()
			if len(line) == 0 {
				continue
			}

			var event ZeroEvent
			if err := json.Unmarshal(line, &event); err != nil {
				continue
			}

			select {
			case events <- event:
			case <-ctx.Done():
				return
			}
		}

		if err := scanner.Err(); err != nil {
			errs <- fmt.Errorf("stream read: %w", err)
		}
	}()

	go func() {
		stderrBytes, _ := io.ReadAll(e.stderr)
		if len(stderrBytes) > 0 {
			errs <- fmt.Errorf("zero stderr: %s", string(stderrBytes))
		}
	}()

	return events, errs
}

func (e *Executor) WriteStdin(data string) error {
	e.mu.Lock()
	defer e.mu.Unlock()
	if e.stdin == nil {
		return fmt.Errorf("stdin not available")
	}
	_, err := e.stdin.Write([]byte(data + "\n"))
	return err
}

func (e *Executor) Cancel() error {
	e.mu.Lock()
	defer e.mu.Unlock()
	if e.cmd != nil && e.cmd.Process != nil {
		return e.cmd.Process.Kill()
	}
	return nil
}

func (e *Executor) Wait() error {
	e.mu.Lock()
	cmd := e.cmd
	e.mu.Unlock()
	if cmd != nil {
		return cmd.Wait()
	}
	return nil
}
