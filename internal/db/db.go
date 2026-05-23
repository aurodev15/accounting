package db

import (
	"database/sql"
	"fmt"
	"auro/accounting/internal/config"
	_ "github.com/microsoft/go-mssqldb"
)

func GetConnection() (*sql.DB, error) {
	settings, err := config.LoadSettings()
	if err != nil {
		return nil, err
	}
	
	c := settings.Database
	connString := fmt.Sprintf("server=%s;port=%d;user id=%s;password=%s;database=%s;encrypt=disable",
		c.Host, c.Port, c.User, c.Password, c.Database)

	db, err := sql.Open("sqlserver", connString)
	if err != nil {
		return nil, err
	}

	return db, nil
}
