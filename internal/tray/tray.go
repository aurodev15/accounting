package tray

import (
	_ "embed"
	"fmt"
	"log"
	"os"
	"os/exec"
	"runtime"

	"github.com/getlantern/systray"
)

//go:embed assets/icon.png
var iconData []byte

func Run(port string) {
	onReady := func() {
		// Set the application icon in the tray
		systray.SetIcon(iconData)
		systray.SetTooltip("Auro Accounting Background Service")

		mOpen := systray.AddMenuItem("Open Dashboard", "Open the web UI")
		systray.AddSeparator()
		mQuit := systray.AddMenuItem("Quit", "Stop the service")

		url := fmt.Sprintf("http://localhost:%s", port)

		for {
			select {
			case <-mOpen.ClickedCh:
				fmt.Printf("Opening Browser to %s...\n", url)
				OpenBrowser(url)
			case <-mQuit.ClickedCh:
				systray.Quit()
				os.Exit(0)
			}
		}
	}

	onExit := func() {}

	systray.Run(onReady, onExit)
}

func OpenBrowser(url string) {
	var err error
	switch runtime.GOOS {
	case "linux":
		err = exec.Command("xdg-open", url).Start()
	case "windows":
		err = exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start()
	case "darwin":
		err = exec.Command("open", url).Start()
	default:
		err = exec.Command("open", url).Start()
	}
	if err != nil {
		log.Printf("Failed to open browser: %v", err)
	}
}
