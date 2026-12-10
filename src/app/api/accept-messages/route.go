package route

import (
	"log"
	"net/http"

	"github.com/itsminar/mystery-message/src/app/api/internal/api"
	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
)

type acceptMessagesRequest struct {
	AcceptMessages *bool `json:"acceptMessages"`
}

func GET(w http.ResponseWriter, r *http.Request) {
	sessionUser, ok := api.RequireUser(w, r)
	if !ok {
		return
	}
	userID, err := api.ObjectID(sessionUser.ID)
	if err != nil {
		log.Printf("invalid user ID in authenticated session: %v", err)
		api.Respond(w, http.StatusUnauthorized, api.ErrorPayload("Not Authenticated!"))
		return
	}
	collection, err := api.Collection(r.Context())
	if err != nil {
		log.Printf("connect to database while reading message settings: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error in getting message acceptance status"))
		return
	}
	var user api.User
	err = collection.FindOne(r.Context(), bson.M{"_id": userID}).Decode(&user)
	if err == mongo.ErrNoDocuments {
		api.Respond(w, http.StatusNotFound, api.ErrorPayload("User not found"))
		return
	}
	if err != nil {
		log.Printf("read message acceptance status: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error in getting message acceptance status"))
		return
	}
	api.Respond(w, http.StatusOK, map[string]any{
		"success": true, "isAcceptingMessages": user.IsAcceptingMessage,
	})
}

func POST(w http.ResponseWriter, r *http.Request) {
	if !api.RequireSameOrigin(w, r) {
		return
	}
	sessionUser, ok := api.RequireUser(w, r)
	if !ok {
		return
	}
	userID, err := api.ObjectID(sessionUser.ID)
	if err != nil {
		log.Printf("invalid user ID in authenticated session: %v", err)
		api.Respond(w, http.StatusUnauthorized, api.ErrorPayload("Not Authenticated!"))
		return
	}
	var input acceptMessagesRequest
	if err := api.DecodeJSON(w, r, &input); err != nil || input.AcceptMessages == nil {
		api.Respond(w, http.StatusBadRequest, api.ErrorPayload("Invalid request body"))
		return
	}
	collection, err := api.Collection(r.Context())
	if err != nil {
		log.Printf("connect to database while updating message settings: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Failed to update user status to accept messages"))
		return
	}
	result, err := collection.UpdateOne(r.Context(), bson.M{"_id": userID}, bson.M{
		"$set": bson.M{"isAcceptingMessage": *input.AcceptMessages},
	})
	if err != nil {
		log.Printf("update message acceptance status: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Failed to update user status to accept messages"))
		return
	}
	if result.MatchedCount == 0 {
		api.Respond(w, http.StatusUnauthorized, api.ErrorPayload("Failed to update user status to accept messages"))
		return
	}
	api.Respond(w, http.StatusOK, map[string]any{
		"success": true,
		"message": "Message Acceptance status Updated successfully.",
		"updatedUser": map[string]any{
			"_id": userID, "isAcceptingMessage": *input.AcceptMessages,
		},
	})
}
