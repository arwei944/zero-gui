package handler

import (
	"encoding/json"
	"net/http"
)

var plans = []map[string]interface{}{}

type PlanHandler struct{}

func NewPlanHandler() *PlanHandler {
	return &PlanHandler{}
}

func (h *PlanHandler) List(w http.ResponseWriter, r *http.Request) {
	json.NewEncoder(w).Encode(plans)
}

func (h *PlanHandler) Get(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	for _, p := range plans {
		if p["id"] == id {
			json.NewEncoder(w).Encode(p)
			return
		}
	}
	http.Error(w, `{"error":"plan not found"}`, http.StatusNotFound)
}
