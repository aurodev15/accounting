package server

import (
	"encoding/json"
	"net/http"

	"auro/accounting/internal/db"
)

type ChartOfAccount struct {
	GLCode          string `json:"glcode"`
	GLShortDesc     string `json:"shortDesc"`
	GLLongDesc      string `json:"accountName"`
	ClassAcctID     string `json:"classAccount"`
	GLCodeType      string `json:"type"`
	NatureOfAccount string `json:"nature"`
	Status          string `json:"status"`
	IndentionLevel  int    `json:"level"`
	ParentGLCode    string `json:"parent"`
}

func handleGetCOA(w http.ResponseWriter, r *http.Request) {
	conn, err := db.GetConnection()
	if err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}
	defer conn.Close()

	query := `
		SELECT 
			GLCode, GLShortDesc, GLLongDesc, ClassAcctID, 
			GLCodeType, NatureOfAccount, Status, IndentionLevel, ParentGLCode
		FROM glChartOfAccount
		ORDER BY GLCode
	`
	rows, err := conn.Query(query)
	if err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}
	defer rows.Close()

	var accounts []ChartOfAccount
	for rows.Next() {
		var a ChartOfAccount
		err := rows.Scan(
			&a.GLCode, &a.GLShortDesc, &a.GLLongDesc, &a.ClassAcctID,
			&a.GLCodeType, &a.NatureOfAccount, &a.Status, &a.IndentionLevel, &a.ParentGLCode,
		)
		if err != nil {
			sendJSONError(w, err.Error(), http.StatusBadRequest)
			return
		}
		accounts = append(accounts, a)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(accounts)
}
