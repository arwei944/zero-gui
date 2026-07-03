package main

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"os/exec"
	"sync"
	"time"
)

var mu sync.Mutex
var sessions = make(map[string]chan struct{})

func main() {
	http.HandleFunc("/start", func(w http.ResponseWriter, r *http.Request) {
		sid := "gui_" + time.Now().Format("20060102150405")
		done := make(chan struct{})

		mu.Lock()
		sessions[sid] = done
		mu.Unlock()

		ctx, cancel := context.WithCancel(context.Background())

		args := []string{
			"exec", "--output-format", "stream-json",
			"--auto", "low",
			"--skip-permissions-unsafe",
			"--init-session-id", sid,
			"say hi",
		}
		cmd := exec.CommandContext(ctx, "zero", args...)
		cmd.Env = append(os.Environ(), "ZERO_NO_COLOR=1")
		cmd.Env = append(cmd.Env, "ZERO_DATA_DIR=C:\\Users\\Administrator\\.local\\share\\zero")
		
		stdin, _ := cmd.StdinPipe()
		_ = stdin
		cmd.Stdout = w
		cmd.Stderr = os.Stderr

		if err := cmd.Start(); err != nil {
			http.Error(w, err.Error(), 500)
			return
		}

		go func() {
			cmd.Wait()
			cancel()
			close(done)
			mu.Lock()
			delete(sessions, sid)
			mu.Unlock()
			fmt.Fprintf(os.Stderr, "Session %s done\n", sid)
		}()
	})

	http.HandleFunc("/resume", func(w http.ResponseWriter, r *http.Request) {
		sid := r.URL.Query().Get("sid")
		if sid == "" {
			http.Error(w, "missing sid", 400)
			return
		}

		mu.Lock()
		prevDone, ok := sessions[sid]
		mu.Unlock()
		if ok {
			<-prevDone
		}

		done := make(chan struct{})
		mu.Lock()
		sessions[sid] = done
		mu.Unlock()

		ctx, cancel := context.WithCancel(context.Background())

		args := []string{
			"exec", "--output-format", "stream-json",
			"--auto", "low",
			"--skip-permissions-unsafe",
			"--resume", sid,
			"say bye",
		}
		fmt.Fprintf(os.Stderr, "Running: zero exec --resume %s\n", sid)

		cmd := exec.CommandContext(ctx, "zero", args...)
		cmd.Env = append(os.Environ(), "ZERO_NO_COLOR=1")
		cmd.Env = append(cmd.Env, "ZERO_DATA_DIR=C:\\Users\\Administrator\\.local\\share\\zero")
		
		stdin, _ := cmd.StdinPipe()
		_ = stdin
		cmd.Stdout = w
		cmd.Stderr = os.Stderr

		if err := cmd.Start(); err != nil {
			http.Error(w, err.Error(), 500)
			return
		}

		go func() {
			cmd.Wait()
			cancel()
			close(done)
			mu.Lock()
			delete(sessions, sid)
			mu.Unlock()
			fmt.Fprintf(os.Stderr, "Resume %s done\n", sid)
		}()
	})

	fmt.Fprintln(os.Stderr, "Server on :9090")
	http.ListenAndServe(":9090", nil)
}
