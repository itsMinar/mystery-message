package api

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"log/slog"
	"net/http"
	"net/url"
	"os"
	"strings"
	"sync"
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
	"go.mongodb.org/mongo-driver/v2/mongo/readpref"
)

const databaseName = "mystery-message"

var (
	clientMu  sync.Mutex
	client    *mongo.Client
	indexOnce sync.Once

	rateLimitMu sync.Mutex
	rateLimits  = map[string][]time.Time{}
)

func init() {
	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stderr, nil)))
}

type StoredMessage struct {
	ID          bson.ObjectID `bson:"_id" json:"_id"`
	RecipientID bson.ObjectID `bson:"recipientId" json:"-"`
	Content     string        `bson:"content" json:"content"`
	CreatedAt   time.Time     `bson:"createdAt" json:"createdAt"`
}

type User struct {
	ID                 bson.ObjectID `bson:"_id" json:"_id"`
	Username           string        `bson:"username" json:"username"`
	Email              string        `bson:"email" json:"email"`
	Password           string        `bson:"password" json:"password"`
	VerifyCode         string        `bson:"verifyCode" json:"verifyCode"`
	VerifyCodeExpiry   time.Time     `bson:"verifyCodeExpiry" json:"verifyCodeExpiry"`
	VerifyCodeAttempts int           `bson:"verifyCodeAttempts" json:"-"`
	IsVerified         bool          `bson:"isVerified" json:"isVerified"`
	IsAcceptingMessage bool          `bson:"isAcceptingMessage" json:"isAcceptingMessage"`
}

type SessionUser struct {
	ID       string `json:"_id"`
	Username string `json:"username"`
}

var ErrUnauthenticated = errors.New("not authenticated")

func Database(ctx context.Context) (*mongo.Database, error) {
	clientMu.Lock()
	defer clientMu.Unlock()

	if client == nil {
		uri := os.Getenv("MONGODB_URI")
		if uri == "" {
			return nil, errors.New("MONGODB_URI is not configured")
		}

		connectedClient, err := mongo.Connect(options.Client().ApplyURI(uri))
		if err != nil {
			return nil, fmt.Errorf("connect to MongoDB: %w", err)
		}
		if err := connectedClient.Ping(ctx, readpref.Primary()); err != nil {
			_ = connectedClient.Disconnect(context.Background())
			return nil, fmt.Errorf("ping MongoDB: %w", err)
		}
		client = connectedClient
	}

	db := client.Database(databaseName)
	indexOnce.Do(func() {
		ensureIndexes(db)
	})
	return db, nil
}

func ensureIndexes(db *mongo.Database) {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	_, err := db.Collection("messages").Indexes().CreateOne(ctx, mongo.IndexModel{
		Keys: bson.D{
			{Key: "recipientId", Value: 1},
			{Key: "createdAt", Value: -1},
		},
	})
	if err != nil {
		slog.Warn("failed to ensure messages index", "error", err)
	}

	_, err = db.Collection("users").Indexes().CreateMany(ctx, []mongo.IndexModel{
		{Keys: bson.D{{Key: "email", Value: 1}}, Options: options.Index().SetUnique(true)},
		{Keys: bson.D{{Key: "username", Value: 1}}, Options: options.Index().SetUnique(true)},
	})
	if err != nil {
		slog.Warn("failed to ensure users indexes", "error", err)
	}
}

func Collection(ctx context.Context) (*mongo.Collection, error) {
	database, err := Database(ctx)
	if err != nil {
		return nil, err
	}
	return database.Collection("users"), nil
}

func MessagesCollection(ctx context.Context) (*mongo.Collection, error) {
	database, err := Database(ctx)
	if err != nil {
		return nil, err
	}
	return database.Collection("messages"), nil
}

func Respond(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(payload); err != nil {
		fmt.Printf("encode API response: %v\n", err)
	}
}

func DecodeJSON(w http.ResponseWriter, r *http.Request, destination any) error {
	decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20))
	return decoder.Decode(destination)
}

func AuthenticatedUser(r *http.Request) (*SessionUser, error) {
	baseURL := strings.TrimSpace(os.Getenv("NEXTAUTH_URL_INTERNAL"))
	if baseURL == "" {
		baseURL = strings.TrimSpace(os.Getenv("NEXTAUTH_URL"))
	}
	if baseURL == "" {
		return nil, errors.New("NEXTAUTH_URL or NEXTAUTH_URL_INTERNAL must be configured")
	}

	sessionURL, err := url.JoinPath(baseURL, "/api/auth/session")
	if err != nil {
		return nil, fmt.Errorf("build NextAuth session URL: %w", err)
	}

	request, err := http.NewRequestWithContext(r.Context(), http.MethodGet, sessionURL, nil)
	if err != nil {
		return nil, fmt.Errorf("create NextAuth session request: %w", err)
	}
	if cookie := r.Header.Get("Cookie"); cookie != "" {
		request.Header.Set("Cookie", cookie)
	}

	response, err := (&http.Client{Timeout: 5 * time.Second}).Do(request)
	if err != nil {
		return nil, fmt.Errorf("request NextAuth session: %w", err)
	}
	defer response.Body.Close()
	if response.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("NextAuth session endpoint returned %d", response.StatusCode)
	}

	var session struct {
		User *SessionUser `json:"user"`
	}
	if err := json.NewDecoder(io.LimitReader(response.Body, 1<<20)).Decode(&session); err != nil {
		return nil, fmt.Errorf("decode NextAuth session: %w", err)
	}
	if session.User == nil || session.User.ID == "" {
		return nil, ErrUnauthenticated
	}
	return session.User, nil
}

func RequireUser(w http.ResponseWriter, r *http.Request) (*SessionUser, bool) {
	user, err := AuthenticatedUser(r)
	if errors.Is(err, ErrUnauthenticated) {
		Respond(w, http.StatusUnauthorized, ErrorPayload("Not Authenticated!"))
		return nil, false
	}
	if err != nil {
		log.Printf("verify NextAuth session: %v", err)
		Respond(w, http.StatusBadGateway, ErrorPayload("Unable to verify session"))
		return nil, false
	}
	return user, true
}

func ObjectID(id string) (bson.ObjectID, error) {
	parsed, err := bson.ObjectIDFromHex(strings.TrimSpace(id))
	if err != nil {
		return bson.NilObjectID, err
	}
	return parsed, nil
}

func ErrorPayload(message string) map[string]any {
	return map[string]any{"success": false, "message": message}
}

func ClientIP(r *http.Request) string {
	if xff := strings.TrimSpace(r.Header.Get("X-Forwarded-For")); xff != "" {
		if idx := strings.IndexByte(xff, ','); idx != -1 {
			xff = xff[:idx]
		}
		if ip := strings.TrimSpace(xff); ip != "" {
			return ip
		}
	}
	if realIP := strings.TrimSpace(r.Header.Get("X-Real-IP")); realIP != "" {
		return realIP
	}
	return r.RemoteAddr
}

func AllowRateLimit(key string, limit int, window time.Duration) bool {
	now := time.Now()
	cutoff := now.Add(-window)

	rateLimitMu.Lock()
	defer rateLimitMu.Unlock()

	timestamps := rateLimits[key]
	valid := timestamps[:0]
	for _, ts := range timestamps {
		if ts.After(cutoff) {
			valid = append(valid, ts)
		}
	}
	if len(valid) >= limit {
		rateLimits[key] = valid
		return false
	}
	rateLimits[key] = append(valid, now)

	// Periodically prune stale keys to keep memory bounded
	if len(rateLimits) > 5000 {
		for k, entries := range rateLimits {
			if len(entries) == 0 || !entries[len(entries)-1].After(cutoff) {
				delete(rateLimits, k)
			}
		}
	}
	return true
}

func RequireSameOrigin(w http.ResponseWriter, r *http.Request) bool {
	allowedBase := strings.TrimSpace(os.Getenv("NEXTAUTH_URL"))
	if allowedBase == "" {
		return true
	}
	allowedURL, err := url.Parse(allowedBase)
	if err != nil || allowedURL.Host == "" {
		return true
	}

	origin := strings.TrimSpace(r.Header.Get("Origin"))
	if origin == "" {
		origin = strings.TrimSpace(r.Header.Get("Referer"))
	}
	if origin == "" {
		Respond(w, http.StatusForbidden, ErrorPayload("Missing Origin header"))
		return false
	}

	parsedOrigin, err := url.Parse(origin)
	if err != nil || !strings.EqualFold(parsedOrigin.Scheme, allowedURL.Scheme) || !strings.EqualFold(parsedOrigin.Host, allowedURL.Host) {
		Respond(w, http.StatusForbidden, ErrorPayload("Invalid request origin"))
		return false
	}
	return true
}
