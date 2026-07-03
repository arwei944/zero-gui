package handler

import (
	"encoding/json"
	"net/http"
)

var cronJobs = []map[string]interface{}{}

type CronHandler struct{}

func NewCronHandler() *CronHandler {
	return &CronHandler{}
}

func (h *CronHandler) List(w http.ResponseWriter, r *http.Request) {
	json.NewEncoder(w).Encode(cronJobs)
}

func (h *CronHandler) Create(w http.ResponseWriter, r *http.Request) {
	var job map[string]interface{}
	if err := json.NewDecoder(r.Body).Decode(&job); err != nil {
		http.Error(w, `{"error":"invalid request"}`, http.StatusBadRequest)
		return
	}
	if job["id"] == nil {
		job["id"] = "cron_" + randomID()
	}
	job["enabled"] = true
	cronJobs = append(cronJobs, job)
	json.NewEncoder(w).Encode(job)
}

func (h *CronHandler) Delete(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	var filtered []map[string]interface{}
	for _, j := range cronJobs {
		if j["id"] != id {
			filtered = append(filtered, j)
		}
	}
	cronJobs = filtered
	json.NewEncoder(w).Encode(map[string]string{"status": "deleted"})
}
