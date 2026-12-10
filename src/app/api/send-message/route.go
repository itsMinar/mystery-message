package route

import (
	"log"
	"net/http"
	"strings"
	"time"

	"github.com/itsminar/mystery-message/src/app/api/internal/api"
	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
)

type sendMessageRequest struct {
	Username string `json:"username"`
	Content  string `json:"content"`
}

func POST(w http.ResponseWriter, r *http.Request) {
	if !api.AllowRateLimit("send:"+api.ClientIP(r), 10, time.Minute) {
		api.Respond(w, http.StatusTooManyRequests, api.ErrorPayload("Too many messages sent. Please slow down."))
		return
	}

	var input sendMessageRequest
	if err := api.DecodeJSON(w, r, &input); err != nil {
		api.Respond(w, http.StatusBadRequest, api.ErrorPayload("Invalid request body"))
		return
	}
	input.Username = strings.ToLower(strings.TrimSpace(input.Username))
	input.Content = strings.TrimSpace(input.Content)
	if input.Username == "" || len([]rune(input.Content)) < 2 || len([]rune(input.Content)) > 300 {
		api.Respond(w, http.StatusBadRequest, api.ErrorPayload("Invalid message content"))
		return
	}

	collection, err := api.Collection(r.Context())
	if err != nil {
		log.Printf("connect to database while sending message: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error in sending messages"))
		return
	}
	var user api.User
	err = collection.FindOne(r.Context(), bson.M{"username": input.Username, "isVerified": true}).Decode(&user)
	if err == mongo.ErrNoDocuments {
		api.Respond(w, http.StatusNotFound, api.ErrorPayload("User not found"))
		return
	}
	if err != nil {
		log.Printf("find recipient for message: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error in sending messages"))
		return
	}
	if !user.IsAcceptingMessage {
		api.Respond(w, http.StatusForbidden, api.ErrorPayload("User is not accepting the messages."))
		return
	}

	messagesCol, err := api.MessagesCollection(r.Context())
	if err != nil {
		log.Printf("connect to messages collection while sending message: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error in sending messages"))
		return
	}

	message := api.StoredMessage{
		ID:          bson.NewObjectID(),
		RecipientID: user.ID,
		Content:     input.Content,
		CreatedAt:   time.Now().UTC(),
	}
	if _, err := messagesCol.InsertOne(r.Context(), message); err != nil {
		log.Printf("save anonymous message: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error in sending messages"))
		return
	}
	api.Respond(w, http.StatusOK, map[string]any{"success": true, "message": "Message send Successfully"})
}
