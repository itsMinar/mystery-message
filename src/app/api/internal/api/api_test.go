package api

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"time"
)

func TestAllowRateLimit(t *testing.T) {
	key := "test-key-" + time.Now().Format(time.RFC3339Nano)

	if !AllowRateLimit(key, 2, time.Minute) {
		t.Fatal("expected first request to be allowed")
	}
	if !AllowRateLimit(key, 2, time.Minute) {
		t.Fatal("expected second request to be allowed")
	}
	if AllowRateLimit(key, 2, time.Minute) {
		t.Fatal("expected third request to be rate-limited")
	}
}

func TestClientIP(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/", nil)
	req.Header.Set("X-Forwarded-For", "203.0.113.10, 10.0.0.1")
	if got := ClientIP(req); got != "203.0.113.10" {
		t.Fatalf("expected 203.0.113.10, got %q", got)
	}
}

func TestRequireSameOrigin(t *testing.T) {
	t.Setenv("NEXTAUTH_URL", "https://mystery.example.com")

	validReq := httptest.NewRequest(http.MethodPost, "/api/accept-messages", nil)
	validReq.Header.Set("Origin", "https://mystery.example.com")
	if !RequireSameOrigin(httptest.NewRecorder(), validReq) {
		t.Fatal("expected matching origin to be allowed")
	}

	evilReq := httptest.NewRequest(http.MethodPost, "/api/accept-messages", nil)
	evilReq.Header.Set("Origin", "https://evil.example.com")
	rec := httptest.NewRecorder()
	if RequireSameOrigin(rec, evilReq) {
		t.Fatal("expected mismatched origin to be rejected")
	}
	if rec.Code != http.StatusForbidden {
		t.Fatalf("expected 403, got %d", rec.Code)
	}
}

func TestAuthenticatedUserFailsClosedWithoutEnv(t *testing.T) {
	t.Setenv("NEXTAUTH_URL", "")
	t.Setenv("NEXTAUTH_URL_INTERNAL", "")

	req := httptest.NewRequest(http.MethodGet, "/api/get-messages", nil)
	req.Host = "evil.example.com"
	if _, err := AuthenticatedUser(req); err == nil {
		t.Fatal("expected error when NEXTAUTH_URL is unset")
	}
}
