package model

type PermissionRequest struct {
	ID          string `json:"id"`
	Action      string `json:"action"`
	Path        string `json:"path,omitempty"`
	Command     string `json:"command,omitempty"`
	Description string `json:"description"`
}

type PermissionResponse struct {
	PermissionID string `json:"permission_id"`
	Approved     bool   `json:"approved"`
}

type PermissionPolicy struct {
	DefaultAllowRead bool `json:"default_allow_read"`
	FileWrite        bool `json:"file_write"`
	Shell            bool `json:"shell"`
	Network          bool `json:"network"`
}
