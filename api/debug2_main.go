package main

import (
	"context"
	"fmt"
	"os"
	"os/exec"
	"time"
)

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	args := []string{
		"exec", "--output-format", "stream-json",
		"--auto", "low",
		"--skip-permissions-unsafe",
		"--resume", "gui_20260704053908",
		"bye",
	}
	cmd := exec.CommandContext(ctx, "zero", args...)
	cmd.Env = append(os.Environ(), "ZERO_NO_COLOR=1")
	cmd.Env = append(cmd.Env, "ZERO_DATA_DIR=C:\\Users\\Administrator\\.local\\share\\zero")

	// Simulate the executor: set up stdin pipe but don't close it
	stdin, _ := cmd.StdinPipe()
	_ = stdin // never closed

	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr

	fmt.Fprintln(os.Stderr, "Starting...")
	if err := cmd.Start(); err != nil {
		fmt.Fprintf(os.Stderr, "Start error: %v\n", err)
		os.Exit(1)
	}
	fmt.Fprintln(os.Stderr, "Started, waiting...")
	if err := cmd.Wait(); err != nil {
		fmt.Fprintf(os.Stderr, "Wait error: %v\n", err)
		os.Exit(1)
	}
	fmt.Fprintln(os.Stderr, "Done")
}
