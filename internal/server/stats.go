package server

import (
	"encoding/json"
	"net/http"
)

func handleGetStats(w http.ResponseWriter, r *http.Request) {
	stats := map[string]interface{}{
		"transactions":    1248,
		"complianceScore": 98.4,
		"alerts":          2,
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(stats)
}
