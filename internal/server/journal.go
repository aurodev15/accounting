package server

import (
	"auro/accounting/internal/db"
	"encoding/json"
	"net/http"
	"fmt"
)

type JournalEntry struct {
	TicketNo     string  `json:"ticketNo"`
	GLCode       string  `json:"glCode"`
	AccountName  string  `json:"accountName"`
	DebitAmount  float64 `json:"debitAmount"`
	CreditAmount float64 `json:"creditAmount"`
}

func handleGetJournalEntries(w http.ResponseWriter, r *http.Request) {
	conn, err := db.GetConnection()
	if err != nil {
		sendJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}
	defer conn.Close()

	// Query to join Journal entries with Chart of Accounts to get the Account Name
	// We use CAST on GLCode to ensure they match even if stored as different types
	query := `
		SELECT 
			'' as TicketNo, 
			ISNULL(CAST(je.GLCode AS VARCHAR(50)), '') as GLCode, 
			ISNULL(coa.GLLongDesc, 'Unknown Account') as AccountName, 
			ISNULL(je.DebitAmount, 0) as DebitAmount, 
			ISNULL(je.CreditAmount, 0) as CreditAmount
		FROM glBranchJournalEntry je
		LEFT JOIN glChartOfAccount coa ON CAST(je.GLCode AS VARCHAR(50)) = CAST(coa.GLCode AS VARCHAR(50))
		ORDER BY je.InsertedDateTime DESC
	`

	rows, err := conn.Query(query)
	if err != nil {
		sendJSONError(w, fmt.Sprintf("Query error: %v", err), http.StatusBadRequest)
		return
	}
	defer rows.Close()

	entries := []JournalEntry{}
	for rows.Next() {
		var e JournalEntry
		err := rows.Scan(&e.TicketNo, &e.GLCode, &e.AccountName, &e.DebitAmount, &e.CreditAmount)
		if err != nil {
			sendJSONError(w, fmt.Sprintf("Scan error: %v", err), http.StatusBadRequest)
			return
		}
		entries = append(entries, e)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(entries)
}
