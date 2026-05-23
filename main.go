package main

import (
	"embed"
	"log"
	"os"

	"auro/accounting/internal/server"
	"auro/accounting/internal/tray"
	"github.com/kardianos/service"
)

const port = "64321"

//go:embed all:frontend/dist
var frontendFS embed.FS

type program struct{}

func (p *program) Start(s service.Service) error {
	// Start the backend server in a goroutine
	go server.Start(port, frontendFS)
	return nil
}

func (p *program) Stop(s service.Service) error {
	return nil
}

func main() {
	svcConfig := &service.Config{
		Name:        "AuroAccounting",
		DisplayName: "Auro Accounting Service",
		Description: "Background engine for Auro Accounting and Compliance.",
	}

	prg := &program{}
	s, err := service.New(prg, svcConfig)
	if err != nil {
		log.Fatal(err)
	}

	// Handle service commands like -service install
	if len(os.Args) > 1 {
		err := service.Control(s, os.Args[1])
		if err != nil {
			log.Fatal(err)
		}
		return
	}

	// Start the service logic in a goroutine
	go func() {
		if err := s.Run(); err != nil {
			log.Printf("Service error: %v", err)
		}
	}()

	// Run the system tray on the main thread (required for macOS)
	tray.Run(port)
}
