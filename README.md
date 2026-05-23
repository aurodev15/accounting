# Auro Accounting

Professional compliance and accounting background service with a modern web dashboard.

## Architecture
- **Backend**: Go (port 64321)
  - Handles background service tasks (AMLA/PESONet).
  - Provides a system tray icon for quick access.
  - Serves API endpoints for the dashboard.
- **Frontend**: Vite + React + TypeScript
  - Modern, minimalist dashboard for monitoring compliance health.
  - Proxies API requests to the Go backend.

## Development Setup

### ⚡ Hot Reload (Recommended)
This mode provides real-time updates for both Go and React.

1.  **Frontend**: Start Vite Dev Server
    ```bash
    cd frontend && npm run dev
    ```
2.  **Backend**: Start Go with Air (Auto-reload)
    ```bash
    # From project root
    air
    ```
3.  **Access**: Open [http://localhost:64321](http://localhost:64321). 
    - Go will proxy all non-API requests to Vite (port 3000).
    - You get Vite's HMR (Hot Module Replacement) and Air's automatic Go rebuilds.

### Manual Setup
...

## Production Build
1. Build the frontend: `cd frontend && npm run build`.
2. Generate Windows metadata: `goversioninfo`.
3. Build the invisible EXE: `GOOS=windows GOARCH=amd64 go build -ldflags="-H windowsgui" -o accounting.exe`.
4. Package with Inno Setup using `setup.iss`.
