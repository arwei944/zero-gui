package handler

import (
	"encoding/json"
	"net/http"
	"os"
	"path/filepath"
	"strings"
)

type FileHandler struct {
	WorkspaceDir string
}

func NewFileHandler() *FileHandler {
	wd, _ := os.Getwd()
	return &FileHandler{WorkspaceDir: wd}
}

func (h *FileHandler) List(w http.ResponseWriter, r *http.Request) {
	path := r.URL.Query().Get("path")
	if path == "" {
		path = "."
	}
	fullPath := filepath.Join(h.WorkspaceDir, path)

	entries, err := os.ReadDir(fullPath)
	if err != nil {
		http.Error(w, `{"error":"cannot read directory"}`, http.StatusBadRequest)
		return
	}

	var fileEntries []map[string]interface{}
	for _, entry := range entries {
		if strings.HasPrefix(entry.Name(), ".") {
			continue
		}

		fileType := "file"
		if entry.IsDir() {
			fileType = "directory"
		}

		entryPath := filepath.Join(path, entry.Name())
		fileEntries = append(fileEntries, map[string]interface{}{
			"name": entry.Name(),
			"path": entryPath,
			"type": fileType,
		})
	}

	if fileEntries == nil {
		fileEntries = []map[string]interface{}{}
	}

	json.NewEncoder(w).Encode(fileEntries)
}

func (h *FileHandler) Read(w http.ResponseWriter, r *http.Request) {
	path := r.URL.Query().Get("path")
	if path == "" {
		http.Error(w, `{"error":"missing path"}`, http.StatusBadRequest)
		return
	}

	fullPath := filepath.Join(h.WorkspaceDir, path)
	content, err := os.ReadFile(fullPath)
	if err != nil {
		http.Error(w, `{"error":"cannot read file"}`, http.StatusNotFound)
		return
	}

	ext := filepath.Ext(path)
	lang := detectLanguage(ext)

	json.NewEncoder(w).Encode(map[string]interface{}{
		"path":     path,
		"content":  string(content),
		"language": lang,
	})
}

func (h *FileHandler) Write(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Path    string `json:"path"`
		Content string `json:"content"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, `{"error":"invalid request"}`, http.StatusBadRequest)
		return
	}

	fullPath := filepath.Join(h.WorkspaceDir, req.Path)
	if err := os.MkdirAll(filepath.Dir(fullPath), 0755); err != nil {
		http.Error(w, `{"error":"cannot create directories"}`, http.StatusInternalServerError)
		return
	}

	if err := os.WriteFile(fullPath, []byte(req.Content), 0644); err != nil {
		http.Error(w, `{"error":"cannot write file"}`, http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(map[string]string{"status": "written"})
}

func (h *FileHandler) Diff(w http.ResponseWriter, r *http.Request) {
	path := r.URL.Query().Get("path")
	if path == "" {
		http.Error(w, `{"error":"missing path"}`, http.StatusBadRequest)
		return
	}

	fullPath := filepath.Join(h.WorkspaceDir, path)
	content, err := os.ReadFile(fullPath)
	if err != nil {
		http.Error(w, `{"error":"cannot read file"}`, http.StatusNotFound)
		return
	}

	json.NewEncoder(w).Encode(map[string]interface{}{
		"path":     path,
		"original": "// No git history available\n// Showing current file content:\n" + string(content),
		"modified": string(content),
	})
}

func (h *FileHandler) Info(w http.ResponseWriter, r *http.Request) {
	json.NewEncoder(w).Encode(map[string]interface{}{
		"workspace": h.WorkspaceDir,
	})
}

func detectLanguage(ext string) string {
	langMap := map[string]string{
		".ts":    "typescript",
		".tsx":   "typescript",
		".js":    "javascript",
		".jsx":   "javascript",
		".go":    "go",
		".py":    "python",
		".rs":    "rust",
		".json":  "json",
		".md":    "markdown",
		".css":   "css",
		".html":  "html",
		".yaml":  "yaml",
		".yml":   "yaml",
		".toml":  "toml",
		".sql":   "sql",
		".sh":    "shell",
		".bash":  "shell",
		".java":  "java",
		".cpp":   "cpp",
		".c":     "c",
		".h":     "c",
		".rb":    "ruby",
		".php":   "php",
		".swift": "swift",
		".kt":    "kotlin",
		".scss":  "scss",
		".less":  "less",
	}
	if lang, ok := langMap[ext]; ok {
		return lang
	}
	return "plaintext"
}
