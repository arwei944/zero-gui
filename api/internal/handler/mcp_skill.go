package handler

import (
	"encoding/json"
	"net/http"
)

var mcpServers = []map[string]interface{}{}

type MCPSkillHandler struct{}

func NewMCPSkillHandler() *MCPSkillHandler {
	return &MCPSkillHandler{}
}

func (h *MCPSkillHandler) MCPServersList(w http.ResponseWriter, r *http.Request) {
	json.NewEncoder(w).Encode(mcpServers)
}

func (h *MCPSkillHandler) MCPServersCreate(w http.ResponseWriter, r *http.Request) {
	var server map[string]interface{}
	if err := json.NewDecoder(r.Body).Decode(&server); err != nil {
		http.Error(w, `{"error":"invalid request"}`, http.StatusBadRequest)
		return
	}
	if server["id"] == nil {
		server["id"] = "mcp_" + randomID()
		server["status"] = "stopped"
	}
	mcpServers = append(mcpServers, server)
	json.NewEncoder(w).Encode(server)
}

func (h *MCPSkillHandler) MCPServersDelete(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	var filtered []map[string]interface{}
	for _, s := range mcpServers {
		if s["id"] != id {
			filtered = append(filtered, s)
		}
	}
	mcpServers = filtered
	json.NewEncoder(w).Encode(map[string]string{"status": "deleted"})
}

func (h *MCPSkillHandler) SkillsList(w http.ResponseWriter, r *http.Request) {
	json.NewEncoder(w).Encode([]map[string]interface{}{})
}

func (h *MCPSkillHandler) SkillsUpdate(w http.ResponseWriter, r *http.Request) {
	name := r.PathValue("name")
	var req struct {
		Content string `json:"content"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, `{"error":"invalid request"}`, http.StatusBadRequest)
		return
	}
	json.NewEncoder(w).Encode(map[string]interface{}{
		"name":    name,
		"content": req.Content,
		"status":  "updated",
	})
}

func randomID() string {
	return "xxxxxxxx"
}
