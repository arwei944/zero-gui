package zero

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"time"

	"github.com/gitlawb/zero-gui/api/internal/model"
)

type SessionManager struct {
	dataDir string
}

func NewSessionManager(dataDir string) *SessionManager {
	return &SessionManager{dataDir: dataDir}
}

func (m *SessionManager) List() ([]model.SessionListItem, error) {
	sessionsDir := filepath.Join(m.dataDir, "sessions")
	entries, err := os.ReadDir(sessionsDir)
	if err != nil {
		if os.IsNotExist(err) {
			return []model.SessionListItem{}, nil
		}
		return nil, fmt.Errorf("read sessions dir: %w", err)
	}

	var sessions []model.SessionListItem
	for _, entry := range entries {
		if entry.IsDir() {
			continue
		}
		if filepath.Ext(entry.Name()) != ".json" {
			continue
		}

		data, err := os.ReadFile(filepath.Join(sessionsDir, entry.Name()))
		if err != nil {
			continue
		}

		var s model.Session
		if err := json.Unmarshal(data, &s); err != nil {
			continue
		}

		sessions = append(sessions, model.SessionListItem{
			ID:        s.ID,
			Title:     s.Title,
			CreatedAt: s.CreatedAt,
			UpdatedAt: s.UpdatedAt,
			Preview:   s.Preview,
		})
	}

	if sessions == nil {
		sessions = []model.SessionListItem{}
	}
	return sessions, nil
}

func (m *SessionManager) Get(id string) (*model.Session, error) {
	path := filepath.Join(m.dataDir, "sessions", id+".json")
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, fmt.Errorf("read session: %w", err)
	}

	var s model.Session
	if err := json.Unmarshal(data, &s); err != nil {
		return nil, fmt.Errorf("parse session: %w", err)
	}
	return &s, nil
}

func (m *SessionManager) Delete(id string) error {
	path := filepath.Join(m.dataDir, "sessions", id+".json")
	return os.Remove(path)
}

func (m *SessionManager) CreateEmpty() *model.Session {
	return &model.Session{
		ID:        fmt.Sprintf("sess_%d", time.Now().UnixNano()),
		Title:     "新会话",
		CreatedAt: time.Now(),
		UpdatedAt: time.Now(),
		Messages:  []model.Message{},
	}
}

func (m *SessionManager) Save(s *model.Session) error {
	sessionsDir := filepath.Join(m.dataDir, "sessions")
	if err := os.MkdirAll(sessionsDir, 0755); err != nil {
		return fmt.Errorf("create sessions dir: %w", err)
	}

	path := filepath.Join(sessionsDir, s.ID+".json")
	data, err := json.MarshalIndent(s, "", "  ")
	if err != nil {
		return fmt.Errorf("marshal session: %w", err)
	}

	return os.WriteFile(path, data, 0644)
}
