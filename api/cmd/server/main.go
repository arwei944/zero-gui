package main

import (
	"log"
	"net/http"
	"os"
	"strings"

	"github.com/gitlawb/zero-gui/api/internal/config"
	"github.com/gitlawb/zero-gui/api/internal/handler"
	"github.com/gitlawb/zero-gui/api/internal/zero"
)

func main() {
	cfg := config.NewManager()

	mgr := zero.NewSessionManager(cfg.ZeroDataDir)
	sessionH := handler.NewSessionHandler(mgr)
	chatH := handler.NewChatHandler(cfg.ZeroBin, cfg.ZeroDataDir)
	configH := handler.NewConfigHandler()
	permH := handler.NewPermissionHandler()
	sysH := handler.NewSystemHandler("0.1.0")

	mux := http.NewServeMux()

	// CORS middleware
	router := corsMiddleware(mux)

	// Static files
	mux.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" {
			staticDir := "../web/dist"
			if _, err := os.Stat(staticDir); os.IsNotExist(err) {
				http.NotFound(w, r)
				return
			}
			http.FileServer(http.Dir(staticDir)).ServeHTTP(w, r)
			return
		}
		indexPath := "../web/dist/index.html"
		if _, err := os.Stat(indexPath); os.IsNotExist(err) {
			http.NotFound(w, r)
			return
		}
		http.ServeFile(w, r, indexPath)
	})

	// Sessions
	mux.HandleFunc("GET /api/sessions", sessionH.List)
	mux.HandleFunc("GET /api/sessions/{id}", sessionH.Get)
	mux.HandleFunc("DELETE /api/sessions/{id}", sessionH.Delete)

	// Chat
	mux.HandleFunc("POST /api/chat", chatH.Start)
	mux.HandleFunc("GET /api/chat/{session_id}/stream", chatH.Stream)
	mux.HandleFunc("POST /api/chat/{session_id}/cancel", chatH.Cancel)

	// Permissions
	mux.HandleFunc("POST /api/permissions/respond", permH.Respond)

	// Config
	mux.HandleFunc("GET /api/providers", configH.ProvidersList)
	mux.HandleFunc("GET /api/models", configH.ModelsList)
	mux.HandleFunc("GET /api/config", configH.ConfigGet)
	mux.HandleFunc("PUT /api/config", configH.ConfigUpdate)

	// System
	mux.HandleFunc("GET /api/version", sysH.Version)
	mux.HandleFunc("GET /api/doctor", sysH.Doctor)

	// Files
	fileH := handler.NewFileHandler()
	mux.HandleFunc("GET /api/files", fileH.List)
	mux.HandleFunc("GET /api/files/read", fileH.Read)
	mux.HandleFunc("POST /api/files/write", fileH.Write)
	mux.HandleFunc("GET /api/files/diff", fileH.Diff)
	mux.HandleFunc("GET /api/files/info", fileH.Info)

	// Git
	gitH := handler.NewGitHandler()
	mux.HandleFunc("GET /api/changes", gitH.Changes)
	mux.HandleFunc("POST /api/changes/commit", gitH.Commit)
	mux.HandleFunc("GET /api/worktrees", gitH.WorktreesList)
	mux.HandleFunc("POST /api/worktrees", gitH.WorktreesCreate)

	// MCP & Skills
	mcpH := handler.NewMCPSkillHandler()
	mux.HandleFunc("GET /api/mcp/servers", mcpH.MCPServersList)
	mux.HandleFunc("POST /api/mcp/servers", mcpH.MCPServersCreate)
	mux.HandleFunc("DELETE /api/mcp/servers/{id}", mcpH.MCPServersDelete)
	mux.HandleFunc("GET /api/skills", mcpH.SkillsList)
	mux.HandleFunc("PUT /api/skills/{name}", mcpH.SkillsUpdate)

	// Cron
	cronH := handler.NewCronHandler()
	mux.HandleFunc("GET /api/cron/jobs", cronH.List)
	mux.HandleFunc("POST /api/cron/jobs", cronH.Create)
	mux.HandleFunc("DELETE /api/cron/jobs/{id}", cronH.Delete)

	// Plans
	planH := handler.NewPlanHandler()
	mux.HandleFunc("GET /api/plans", planH.List)
	mux.HandleFunc("GET /api/plans/{id}", planH.Get)

	// Usage
	usageH := handler.NewUsageHandler()
	mux.HandleFunc("GET /api/usage", usageH.Stats)
	mux.HandleFunc("GET /api/context", usageH.Stats)

	port := cfg.Port
	log.Printf("Zero GUI API starting on :%s", port)
	log.Fatal(http.ListenAndServe(":"+port, router))
}

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		// Handle static files
		if !strings.HasPrefix(r.URL.Path, "/api") && r.URL.Path != "/" {
			staticDir := "../web/dist"
			if _, err := os.Stat(staticDir); os.IsNotExist(err) {
				http.NotFound(w, r)
				return
			}
			http.FileServer(http.Dir(staticDir)).ServeHTTP(w, r)
			return
		}

		next.ServeHTTP(w, r)
	})
}
