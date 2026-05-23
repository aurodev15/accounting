package server

import (
	"auro/accounting/internal/db"
	"encoding/json"
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
)

type AccountClassification struct {
	ID          int    `json:"id"`
	Code        string `json:"code"`
	Description string `json:"description"`
	Nature      string `json:"nature"`
	InsertedBy  int    `json:"insertedBy"`
	UpdatedBy   int    `json:"updatedBy"`
}

func handleGetClassifications(w http.ResponseWriter, r *http.Request) {
	conn, err := db.GetConnection()
	if err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}
	defer conn.Close()

	query := `
		SELECT 
			ClassAcctID, ClassAcctCode, ClassAcctDesc, NatureOfAccount, 
			InsertedByUserID, UpdatedByUserID
		FROM glClassificationOfAccount
		ORDER BY ClassAcctCode
	`

	rows, err := conn.Query(query)
	if err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}
	defer rows.Close()

	var classifications []AccountClassification
	for rows.Next() {
		var c AccountClassification
		err := rows.Scan(&c.ID, &c.Code, &c.Description, &c.Nature, &c.InsertedBy, &c.UpdatedBy)
		if err != nil {
			sendJSONError(w, err.Error(), http.StatusBadRequest)
			return
		}
		classifications = append(classifications, c)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(classifications)
}

func handleCreateClassification(w http.ResponseWriter, r *http.Request) {
	var c AccountClassification
	if err := json.NewDecoder(r.Body).Decode(&c); err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}

	conn, err := db.GetConnection()
	if err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}
	defer conn.Close()

	// Check if ID is unique
	var countID int
	err = conn.QueryRow("SELECT COUNT(*) FROM glClassificationOfAccount WHERE ClassAcctID = @p1", c.ID).Scan(&countID)
	if err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}
	if countID > 0 {
		sendJSONError(w, "Classification ID already exists", http.StatusBadRequest)
		return
	}

	query := `
		INSERT INTO glClassificationOfAccount 
		(ClassAcctID, ClassAcctCode, ClassAcctDesc, NatureOfAccount, InsertedByUserID, UpdatedByUserID, InsertedDateTime, UpdatedDateTime)
		VALUES (@p1, @p2, @p3, @p4, @p5, @p6, GETDATE(), GETDATE())
	`
	_, err = conn.Exec(query, c.ID, c.Code, c.Description, c.Nature, c.InsertedBy, c.UpdatedBy)
	if err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}

	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(c)
}

func handleUpdateClassification(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var c AccountClassification
	if err := json.NewDecoder(r.Body).Decode(&c); err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}

	conn, err := db.GetConnection()
	if err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}
	defer conn.Close()

	origID, err := strconv.Atoi(id)
	if err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}

	// Check if the ID is changed, and if so, check if the new ID is unique
	if c.ID != origID {
		var countID int
		err = conn.QueryRow("SELECT COUNT(*) FROM glClassificationOfAccount WHERE ClassAcctID = @p1", c.ID).Scan(&countID)
		if err != nil {
			sendJSONError(w, err.Error(), http.StatusBadRequest)
			return
		}
		if countID > 0 {
			sendJSONError(w, "Classification ID already exists", http.StatusBadRequest)
			return
		}
	}

	query := `
		UPDATE glClassificationOfAccount 
		SET ClassAcctID = @p1, ClassAcctCode = @p2, ClassAcctDesc = @p3, NatureOfAccount = @p4, UpdatedByUserID = @p5, UpdatedDateTime = GETDATE()
		WHERE ClassAcctID = @p6
	`
	_, err = conn.Exec(query, c.ID, c.Code, c.Description, c.Nature, c.UpdatedBy, origID)
	if err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}

	json.NewEncoder(w).Encode(c)
}

func handleDeleteClassification(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")

	conn, err := db.GetConnection()
	if err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}
	defer conn.Close()

	query := "DELETE FROM glClassificationOfAccount WHERE ClassAcctID = @p1"
	_, err = conn.Exec(query, id)
	if err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}
