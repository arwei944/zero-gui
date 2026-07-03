package model

import "time"

type Session struct {
	ID        string                 `json:"id"`
	Title     string                 `json:"title"`
	CreatedAt time.Time              `json:"created_at"`
	UpdatedAt time.Time              `json:"updated_at"`
	Preview   string                 `json:"preview"`
	Messages  []Message              `json:"messages,omitempty"`
	Metadata  map[string]interface{} `json:"metadata,omitempty"`
}

type SessionListItem struct {
	ID        string    `json:"id"`
	Title     string    `json:"title"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
	Preview   string    `json:"preview"`
}
