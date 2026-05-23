package server

import (
	"embed"
	"io/fs"
	"log"
	"net/http"
	"net/http/httputil"
	"net/url"
	"os"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
)

func Start(port string, frontendFS embed.FS) {
	r := chi.NewRouter()

	r.Use(middleware.RequestID)
	r.Use(middleware.RealIP)
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)

	r.Route("/api", func(r chi.Router) {
		r.Get("/stats", handleGetStats)
		r.Get("/settings", handleGetSettings)
		r.Post("/settings", handleSaveSettings)
		r.Post("/test-connection", handleTestConnection)
		r.Get("/coa", handleGetCOA)
		r.Get("/classifications", handleGetClassifications)
		r.Post("/classifications", handleCreateClassification)
		r.Put("/classifications/{id}", handleUpdateClassification)
		r.Delete("/classifications/{id}", handleDeleteClassification)
		r.Get("/journal", handleGetJournalEntries)
		r.Get("/ledger", handleGetLedger)
	})

	if os.Getenv("APP_ENV") == "dev" {
		log.Println("Development mode: Proxying frontend to http://localhost:3000")
		target, _ := url.Parse("http://localhost:3000")
		proxy := httputil.NewSingleHostReverseProxy(target)
		r.Handle("/*", http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			proxy.ServeHTTP(w, r)
		}))
	} else {
		distFS, err := fs.Sub(frontendFS, "frontend/dist")
		if err != nil {
			log.Fatal(err)
		}
		staticHandler := http.FileServer(http.FS(distFS))
		r.Get("/*", func(w http.ResponseWriter, r *http.Request) {
			path := strings.TrimPrefix(r.URL.Path, "/")
			if path == "" {
				path = "index.html"
			}
			_, err := distFS.Open(path)
			if err != nil {
				r.URL.Path = "/"
				staticHandler.ServeHTTP(w, r)
				return
			}
			staticHandler.ServeHTTP(w, r)
		})
	}

	log.Printf("Backend server starting on port %s...", port)
	if err := http.ListenAndServe(":"+port, r); err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}
