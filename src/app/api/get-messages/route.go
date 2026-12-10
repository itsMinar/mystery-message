package route

import (
	"log"
	"net/http"
	"sort"

	"github.com/itsminar/mystery-message/src/app/api/internal/api"
	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
)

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
		log.Printf("connect to database while reading messages: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error in getting messages"))
		return
	}

	var user api.User
	err = collection.FindOne(r.Context(), bson.M{"_id": userID}).Decode(&user)
	if err == mongo.ErrNoDocuments {
		api.Respond(w, http.StatusNotFound, api.ErrorPayload("User not found"))
		return
	}
	if err != nil {
		log.Printf("read inbox messages: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error in getting messages"))
		return
	}
	if len(user.Messages) == 0 {
		api.Respond(w, http.StatusOK, map[string]any{"success": true, "messages": []api.Message{}})
		return
	}
	sort.Slice(user.Messages, func(i, j int) bool {
		return user.Messages[i].CreatedAt.After(user.Messages[j].CreatedAt)
	})
	api.Respond(w, http.StatusOK, map[string]any{"success": true, "messages": user.Messages})
}
