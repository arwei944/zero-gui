package handler

import (
	"encoding/json"
	"net/http"

	"github.com/gitlawb/zero-gui/api/internal/model"
)

type ConfigHandler struct{}

func NewConfigHandler() *ConfigHandler {
	return &ConfigHandler{}
}

func (h *ConfigHandler) ProvidersList(w http.ResponseWriter, r *http.Request) {
	json.NewEncoder(w).Encode([]model.Provider{})
}

func (h *ConfigHandler) ModelsList(w http.ResponseWriter, r *http.Request) {
	json.NewEncoder(w).Encode([]model.Model{})
}

func (h *ConfigHandler) ConfigGet(w http.ResponseWriter, r *http.Request) {
	json.NewEncoder(w).Encode(map[string]interface{}{
		"active_provider": nil,
		"active_model":    nil,
	})
}

func (h *ConfigHandler) ConfigUpdate(w http.ResponseWriter, r *http.Request) {
	var cfg map[string]interface{}
	if err := json.NewDecoder(r.Body).Decode(&cfg); err != nil {
		http.Error(w, `{"error":"invalid config"}`, http.StatusBadRequest)
		return
	}
	json.NewEncoder(w).Encode(map[string]string{"status": "updated"})
}
