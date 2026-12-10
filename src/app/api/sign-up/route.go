package route

import (
	"context"
	"crypto/rand"
	"encoding/json"
	"fmt"
	"html"
	"log"
	"math/big"
	"net/http"
	"net/mail"
	"os"
	"regexp"
	"strings"
	"time"

	"github.com/itsminar/mystery-message/src/app/api/internal/api"
	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"golang.org/x/crypto/bcrypt"
)

var validUsername = regexp.MustCompile(`^[a-zA-Z0-9_]{2,20}$`)

type signUpRequest struct {
	Username string `json:"username"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

func POST(w http.ResponseWriter, r *http.Request) {
	if !api.AllowRateLimit("signup:"+api.ClientIP(r), 5, 15*time.Minute) {
		api.Respond(w, http.StatusTooManyRequests, api.ErrorPayload("Too many sign-up attempts. Please try again later."))
		return
	}

	var input signUpRequest
	if err := api.DecodeJSON(w, r, &input); err != nil {
		api.Respond(w, http.StatusBadRequest, api.ErrorPayload("Invalid request body"))
		return
	}

	input.Username = strings.ToLower(strings.TrimSpace(input.Username))
	input.Email = strings.ToLower(strings.TrimSpace(input.Email))
	if !validUsername.MatchString(input.Username) || len(input.Password) < 8 || len(input.Password) > 72 {
		api.Respond(w, http.StatusBadRequest, api.ErrorPayload("Invalid username or password (password must be 8–72 characters)"))
		return
	}
	parsedEmail, err := mail.ParseAddress(input.Email)
	if err != nil || parsedEmail.Address != input.Email {
		api.Respond(w, http.StatusBadRequest, api.ErrorPayload("Invalid Email address"))
		return
	}

	collection, err := api.Collection(r.Context())
	if err != nil {
		log.Printf("connect to database during registration: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error Registering User"))
		return
	}

	var existingUsername api.User
	err = collection.FindOne(r.Context(), bson.M{
		"username": input.Username,
	}).Decode(&existingUsername)
	if err == nil {
		if existingUsername.IsVerified {
			api.Respond(w, http.StatusBadRequest, api.ErrorPayload("Username is already taken."))
			return
		}
		if existingUsername.Email != input.Email {
			if existingUsername.VerifyCodeExpiry.After(time.Now()) {
				api.Respond(w, http.StatusBadRequest, api.ErrorPayload("Username is already taken."))
				return
			}
			if _, delErr := collection.DeleteOne(r.Context(), bson.M{"_id": existingUsername.ID}); delErr != nil {
				log.Printf("clean up expired unverified username: %v", delErr)
				api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error Registering User"))
				return
			}
		}
	} else if err != mongo.ErrNoDocuments {
		log.Printf("check username during registration: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error Registering User"))
		return
	}

	codeValue, err := rand.Int(rand.Reader, big.NewInt(900000))
	if err != nil {
		log.Printf("generate verification code: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error Registering User"))
		return
	}
	code := fmt.Sprintf("%06d", codeValue.Int64()+100000)
	expiry := time.Now().Add(time.Hour)
	passwordHash, err := bcrypt.GenerateFromPassword([]byte(input.Password), 10)
	if err != nil {
		log.Printf("hash account password: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error Registering User"))
		return
	}

	var existingEmail api.User
	err = collection.FindOne(r.Context(), bson.M{"email": input.Email}).Decode(&existingEmail)
	switch {
	case err == nil && existingEmail.IsVerified:
		api.Respond(w, http.StatusBadRequest, api.ErrorPayload("User already exist with this email"))
		return
	case err == nil:
		_, err = collection.UpdateOne(r.Context(), bson.M{"_id": existingEmail.ID}, bson.M{
			"$set": bson.M{
				"username": input.Username, "password": string(passwordHash),
				"verifyCode": code, "verifyCodeExpiry": expiry, "verifyCodeAttempts": 0,
			},
		})
		if err != nil {
			log.Printf("update pending registration: %v", err)
			api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error Registering User"))
			return
		}
	case err == mongo.ErrNoDocuments:
		user := api.User{
			ID: bson.NewObjectID(), Username: input.Username, Email: input.Email, Password: string(passwordHash),
			VerifyCode: code, VerifyCodeExpiry: expiry, IsVerified: false,
			IsAcceptingMessage: true, Messages: []api.Message{},
		}
		if _, err := collection.InsertOne(r.Context(), user); err != nil {
			log.Printf("create pending registration: %v", err)
			api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error Registering User"))
			return
		}
	default:
		log.Printf("check email during registration: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error Registering User"))
		return
	}

	if err := sendVerificationEmail(r.Context(), input.Email, input.Username, code); err != nil {
		log.Printf("send verification email: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Failed to send verification email"))
		return
	}

	api.Respond(w, http.StatusCreated, map[string]any{
		"success": true,
		"message": "User registered successfully. Please verify your email.",
	})
}

func sendVerificationEmail(ctx context.Context, email, username, code string) error {
	key := os.Getenv("RESEND_API_KEY")
	if key == "" {
		return fmt.Errorf("RESEND_API_KEY is not configured")
	}

	from := strings.TrimSpace(os.Getenv("EMAIL_FROM"))
	if from == "" {
		from = "onboarding@resend.dev"
	}

	body := map[string]any{
		"from":    from,
		"to":      []string{email},
		"subject": "Verification code | Mystery Message",
		"html": fmt.Sprintf(
			"<main style=\"font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:32px;color:#201b2d\"><p>Hello %s,</p><h1>Your verification code</h1><p style=\"font-size:32px;font-weight:700;letter-spacing:8px;color:#7653df\">%s</p><p>This code expires in one hour.</p></main>",
			html.EscapeString(username), html.EscapeString(code),
		),
	}
	encoded, err := json.Marshal(body)
	if err != nil {
		return fmt.Errorf("encode verification email: %w", err)
	}
	request, err := http.NewRequestWithContext(ctx, http.MethodPost, "https://api.resend.com/emails", strings.NewReader(string(encoded)))
	if err != nil {
		return fmt.Errorf("create verification email request: %w", err)
	}
	request.Header.Set("Authorization", "Bearer "+key)
	request.Header.Set("Content-Type", "application/json")

	response, err := (&http.Client{Timeout: 10 * time.Second}).Do(request)
	if err != nil {
		return fmt.Errorf("send verification email: %w", err)
	}
	defer response.Body.Close()
	if response.StatusCode < 200 || response.StatusCode >= 300 {
		return fmt.Errorf("Resend returned HTTP %d", response.StatusCode)
	}
	return nil
}
