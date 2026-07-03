package model

type ToolCall struct {
	ID     string                 `json:"id"`
	Tool   string                 `json:"tool"`
	Args   map[string]interface{} `json:"args"`
	Status string                 `json:"status"`
	Result string                 `json:"result,omitempty"`
}
