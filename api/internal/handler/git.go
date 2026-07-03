package handler

import (
	"encoding/json"
	"net/http"
	"os"
	"os/exec"
	"strings"
)

type GitHandler struct {
	WorkspaceDir string
}

func NewGitHandler() *GitHandler {
	wd, _ := os.Getwd()
	return &GitHandler{WorkspaceDir: wd}
}

func (h *GitHandler) Changes(w http.ResponseWriter, r *http.Request) {
	cmd := exec.Command("git", "-C", h.WorkspaceDir, "status", "--porcelain")
	output, err := cmd.Output()
	if err != nil {
		json.NewEncoder(w).Encode([]map[string]interface{}{})
		return
	}

	lines := strings.Split(strings.TrimSpace(string(output)), "\n")
	var changes []map[string]interface{}

	for _, line := range lines {
		if line == "" {
			continue
		}
		status := strings.TrimSpace(line[:2])
		path := strings.TrimSpace(line[3:])

		var changeType string
		switch {
		case strings.HasPrefix(status, "M"):
			changeType = "modified"
		case strings.HasPrefix(status, "A"):
			changeType = "added"
		case strings.HasPrefix(status, "D"):
			changeType = "deleted"
		case strings.HasPrefix(status, "R"):
			changeType = "renamed"
		default:
			changeType = "modified"
		}

		changes = append(changes, map[string]interface{}{
			"path":   path,
			"status": changeType,
			"staged": !strings.HasPrefix(status, " "),
		})
	}

	if changes == nil {
		changes = []map[string]interface{}{}
	}

	json.NewEncoder(w).Encode(changes)
}

func (h *GitHandler) Commit(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Message string `json:"message"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, `{"error":"invalid request"}`, http.StatusBadRequest)
		return
	}

	addCmd := exec.Command("git", "-C", h.WorkspaceDir, "add", "-A")
	if err := addCmd.Run(); err != nil {
		http.Error(w, `{"error":"git add failed"}`, http.StatusInternalServerError)
		return
	}

	commitCmd := exec.Command("git", "-C", h.WorkspaceDir, "commit", "-m", req.Message)
	if err := commitCmd.Run(); err != nil {
		http.Error(w, `{"error":"git commit failed"}`, http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(map[string]string{"status": "committed"})
}

func (h *GitHandler) WorktreesList(w http.ResponseWriter, r *http.Request) {
	cmd := exec.Command("git", "-C", h.WorkspaceDir, "worktree", "list", "--porcelain")
	output, err := cmd.Output()
	if err != nil {
		json.NewEncoder(w).Encode([]map[string]interface{}{})
		return
	}

	lines := strings.Split(strings.TrimSpace(string(output)), "\n")
	var worktrees []map[string]interface{}
	var current map[string]interface{}

	for _, line := range lines {
		if strings.HasPrefix(line, "worktree ") {
			if current != nil {
				worktrees = append(worktrees, current)
			}
			current = map[string]interface{}{
				"path":  strings.TrimPrefix(line, "worktree "),
				"dirty": false,
			}
		} else if strings.HasPrefix(line, "branch ") && current != nil {
			ref := strings.TrimPrefix(line, "branch ")
			parts := strings.Split(ref, "/")
			current["branch"] = parts[len(parts)-1]
		} else if strings.HasPrefix(line, "HEAD ") && current != nil {
			current["commit"] = strings.TrimPrefix(line, "HEAD ")[:8]
		}
	}
	if current != nil {
		worktrees = append(worktrees, current)
	}

	if worktrees == nil {
		worktrees = []map[string]interface{}{}
	}

	json.NewEncoder(w).Encode(worktrees)
}

func (h *GitHandler) WorktreesCreate(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Path   string `json:"path"`
		Branch string `json:"branch"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, `{"error":"invalid request"}`, http.StatusBadRequest)
		return
	}

	cmd := exec.Command("git", "-C", h.WorkspaceDir, "worktree", "add", req.Path, req.Branch)
	if err := cmd.Run(); err != nil {
		http.Error(w, `{"error":"git worktree add failed"}`, http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(map[string]string{"status": "created"})
}
