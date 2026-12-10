package route

import (
	"log"
	"net/http"
	"regexp"
	"strings"

	"github.com/itsminar/mystery-message/src/app/api/internal/api"
	"go.mongodb.org/mongo-driver/v2/bson"
)

var usernamePattern = regexp.MustCompile(`^[a-zA-Z0-9_]{2,20}$`)

func GET(w http.ResponseWriter, r *http.Request) {
	username := strings.TrimSpace(r.URL.Query().Get("username"))
	if len(username) < 2 {
		api.Respond(w, http.StatusBadRequest, api.ErrorPayload("Username must be at least 2 characters"))
		return
	}
	if len(username) > 20 {
		api.Respond(w, http.StatusBadRequest, api.ErrorPayload("Username must be at not more than 20 characters"))
		return
	}
	if !usernamePattern.MatchString(username) {
		api.Respond(w, http.StatusBadRequest, api.ErrorPayload("Username must not contain special characters"))
		return
	}

	collection, err := api.Collection(r.Context())
	if err != nil {
		log.Printf("connect to database during username check: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error Checking Username"))
		return
	}
	count, err := collection.CountDocuments(r.Context(), bson.M{
		"username": strings.ToLower(username), "isVerified": true,
	})
	if err != nil {
		log.Printf("check username availability: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error Checking Username"))
		return
	}
	if count > 0 {
		api.Respond(w, http.StatusBadRequest, api.ErrorPayload("Username is already taken."))
		return
	}
	api.Respond(w, http.StatusOK, map[string]any{"success": true, "message": "Username is available"})
}
