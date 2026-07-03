package handler

import (
	"encoding/json"
	"net/http"
)

type UsageHandler struct{}

func NewUsageHandler() *UsageHandler {
	return &UsageHandler{}
}

func (h *UsageHandler) Stats(w http.ResponseWriter, r *http.Request) {
	json.NewEncoder(w).Encode(map[string]interface{}{
		"totalTokens": 0,
		"totalCost":   0.0,
		"byModel":     []map[string]interface{}{},
		"byDay":       []map[string]interface{}{},
	})
}
