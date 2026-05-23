package config

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"time"

	_ "github.com/microsoft/go-mssqldb"
)

type DatabaseConfig struct {
	Host     string `json:"host"`
	Port     int    `json:"port"`
	User     string `json:"user"`
	Password string `json:"password"`
	Database string `json:"database"`
}

type AppSettings struct {
	Database DatabaseConfig `json:"database"`
}

const (
	AppName    = "AuroAccounting"
	ConfigFile = "settings.json"
)

func getSettingsPath() (string, error) {
	configDir, err := os.UserConfigDir()
	if err != nil {
		return "", err
	}

	appDir := filepath.Join(configDir, AppName)
	if _, err := os.Stat(appDir); os.IsNotExist(err) {
		err := os.MkdirAll(appDir, 0755)
		if err != nil {
			return "", err
		}
	}

	return filepath.Join(appDir, ConfigFile), nil
}

func LoadSettings() (*AppSettings, error) {
	path, err := getSettingsPath()
	if err != nil {
		return nil, err
	}

	if _, err := os.Stat(path); os.IsNotExist(err) {
		return &AppSettings{
			Database: DatabaseConfig{
				Host: "localhost",
				Port: 1433,
				User: "sa",
			},
		}, nil
	}

	data, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}

	if len(data) == 0 {
		return &AppSettings{
			Database: DatabaseConfig{
				Host: "localhost",
				Port: 1433,
				User: "sa",
			},
		}, nil
	}

	var settings AppSettings
	err = json.Unmarshal(data, &settings)
	if err != nil {
		return nil, err
	}

	return &settings, nil
}

func SaveSettings(settings *AppSettings) error {
	path, err := getSettingsPath()
	if err != nil {
		return err
	}

	data, err := json.MarshalIndent(settings, "", "  ")
	if err != nil {
		return err
	}

	fmt.Printf("Saving settings to: %s\n", path)
	return os.WriteFile(path, data, 0644)
}

func (c *DatabaseConfig) TestConnection() error {
	connString := fmt.Sprintf("server=%s;port=%d;user id=%s;password=%s;database=%s;encrypt=disable",
		c.Host, c.Port, c.User, c.Password, c.Database)

	db, err := sql.Open("sqlserver", connString)
	if err != nil {
		return err
	}
	defer db.Close()

	// Set a timeout for the ping
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := db.PingContext(ctx); err != nil {
		return err
	}

	return nil
}
