package handler

import (
	"encoding/json"
	"net/http"

	"github.com/gitlawb/zero-gui/api/internal/model"
)

type PermissionHandler struct{}

func NewPermissionHandler() *PermissionHandler {
	return &PermissionHandler{}
}

func (h *PermissionHandler) Respond(w http.ResponseWriter, r *http.Request) {
	var req model.PermissionResponse
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, `{"error":"invalid request"}`, http.StatusBadRequest)
		return
	}
	json.NewEncoder(w).Encode(map[string]string{"status": "ok"})
}

func (h *PermissionHandler) Policy(w http.ResponseWriter, r *http.Request) {
	json.NewEncoder(w).Encode(model.PermissionPolicy{
		DefaultAllowRead: true,
		FileWrite:        false,
		Shell:            false,
		Network:          false,
	})
}
