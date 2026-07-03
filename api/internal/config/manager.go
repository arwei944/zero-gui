package config

import (
	"os"
)

type Manager struct {
	Port        string
	ZeroBin     string
	ZeroDataDir string
}

func NewManager() *Manager {
	return &Manager{
		Port:        getEnv("API_PORT", "8080"),
		ZeroBin:     getEnv("ZERO_BIN", "zero"),
		ZeroDataDir: getEnv("ZERO_DATA_DIR", getDefaultDataDir()),
	}
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func getDefaultDataDir() string {
	home, err := os.UserHomeDir()
	if err != nil {
		return ".zero"
	}
	return home + "/.local/share/zero"
}
