package server

import (
	"auro/accounting/internal/db"
	"encoding/json"
	"fmt"
	"net/http"
	"time"
)

type LedgerEntry struct {
	BranchGLID          float64   `json:"id"`
	TransactionDateTime time.Time `json:"date"`
	GLCode              string    `json:"glCode"`
	AccountName         string    `json:"accountName"`
	Description         string    `json:"description"`
	Remarks             string    `json:"remarks"`
	BeginningBalance    float64   `json:"beginningBalance"`
	DebitAmount         float64   `json:"debitAmount"`
	CreditAmount        float64   `json:"creditAmount"`
	EndingBalance       float64   `json:"endingBalance"`
	Level               int       `json:"level"`
}

func handleGetLedger(w http.ResponseWriter, r *http.Request) {
	date := r.URL.Query().Get("date")

	conn, err := db.GetConnection()
	if err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}
	defer conn.Close()

	query := `
		SELECT 
			gl.BranchGLID,
			gl.TransactionDateTime,
			ISNULL(CAST(gl.GLCode AS VARCHAR(50)), '') as GLCode,
			ISNULL(coa.GLLongDesc, 'Unknown Account') as AccountName,
			ISNULL(gl.Description, '') as Description,
			ISNULL(gl.Remarks, '') as Remarks,
			ISNULL(gl.BeginningBalance, 0) as BeginningBalance,
			ISNULL(gl.DebitAmount, 0) as DebitAmount,
			ISNULL(gl.CreditAmount, 0) as CreditAmount,
			ISNULL(gl.EndingBalance, 0) as EndingBalance,
			ISNULL(coa.IndentionLevel, 0) as IndentionLevel
		FROM glBranchGL gl
		LEFT JOIN glChartOfAccount coa ON CAST(gl.GLCode AS VARCHAR(50)) = CAST(coa.GLCode AS VARCHAR(50))
		WHERE 1=1
	`

	args := []interface{}{}
	if date != "" {
		query += " AND CAST(gl.TransactionDateTime AS DATE) = @p1"
		args = append(args, date)
	}

	query += " ORDER BY gl.GLCode ASC, gl.TransactionDateTime DESC"

	rows, err := conn.Query(query, args...)
	if err != nil {
		sendJSONError(w, fmt.Sprintf("Query error: %v", err), http.StatusBadRequest)
		return
	}
	defer rows.Close()

	entries := []LedgerEntry{}
	for rows.Next() {
		var e LedgerEntry
		err := rows.Scan(
			&e.BranchGLID, &e.TransactionDateTime, &e.GLCode, &e.AccountName,
			&e.Description, &e.Remarks, &e.BeginningBalance, &e.DebitAmount,
			&e.CreditAmount, &e.EndingBalance, &e.Level,
		)
		if err != nil {
			sendJSONError(w, fmt.Sprintf("Scan error: %v", err), http.StatusBadRequest)
			return
		}
		entries = append(entries, e)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(entries)
}
