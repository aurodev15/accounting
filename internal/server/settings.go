package server

import (
	"encoding/json"
	"net/http"

	"auro/accounting/internal/config"
)

func sendJSONError(w http.ResponseWriter, message string, code int) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	json.NewEncoder(w).Encode(map[string]string{"error": message})
}

func handleGetSettings(w http.ResponseWriter, r *http.Request) {
	settings, err := config.LoadSettings()
	if err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(settings)
}

func handleSaveSettings(w http.ResponseWriter, r *http.Request) {
	var settings config.AppSettings
	if err := json.NewDecoder(r.Body).Decode(&settings); err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}

	// Always validate connection before saving
	if err := settings.Database.TestConnection(); err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}

	if err := config.SaveSettings(&settings); err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{"message": "Settings saved successfully"})
}

func handleTestConnection(w http.ResponseWriter, r *http.Request) {
	var dbConfig config.DatabaseConfig
	if err := json.NewDecoder(r.Body).Decode(&dbConfig); err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}

	if err := dbConfig.TestConnection(); err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{"message": "Connection successful"})
}
