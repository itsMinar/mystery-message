package route

import (
	"log"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/itsminar/mystery-message/src/app/api/internal/api"
	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
)

type verifyRequest struct {
	Username string `json:"username"`
	Code     string `json:"code"`
}

func POST(w http.ResponseWriter, r *http.Request) {
	var input verifyRequest
	if err := api.DecodeJSON(w, r, &input); err != nil {
		api.Respond(w, http.StatusBadRequest, api.ErrorPayload("Invalid request body"))
		return
	}
	username, err := url.PathUnescape(input.Username)
	if err != nil || strings.TrimSpace(username) == "" || input.Code == "" {
		api.Respond(w, http.StatusBadRequest, api.ErrorPayload("Invalid request body"))
		return
	}

	collection, err := api.Collection(r.Context())
	if err != nil {
		log.Printf("connect to database during verification: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error Verifying User"))
		return
	}
	var user api.User
	err = collection.FindOne(r.Context(), bson.M{"username": strings.ToLower(username)}).Decode(&user)
	if err == mongo.ErrNoDocuments {
		api.Respond(w, http.StatusBadRequest, api.ErrorPayload("User not found!"))
		return
	}
	if err != nil {
		log.Printf("find user for verification: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error Verifying User"))
		return
	}
	if !user.VerifyCodeExpiry.After(time.Now()) {
		api.Respond(w, http.StatusBadRequest, api.ErrorPayload("Verification code is Expired, Please sign up again to get a new code."))
		return
	}
	if user.VerifyCode != input.Code {
		api.Respond(w, http.StatusBadRequest, api.ErrorPayload("Incorrect Verification Code."))
		return
	}
	if _, err := collection.UpdateOne(r.Context(), bson.M{"_id": user.ID}, bson.M{
		"$set": bson.M{"isVerified": true},
	}); err != nil {
		log.Printf("verify user account: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error Verifying User"))
		return
	}
	api.Respond(w, http.StatusOK, map[string]any{
		"success": true, "message": "Account Verified Successfully!",
	})
}
