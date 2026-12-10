package route

import (
	"log"
	"net/http"
	"strconv"

	"github.com/itsminar/mystery-message/src/app/api/internal/api"
	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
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

	page := 1
	if rawPage := r.URL.Query().Get("page"); rawPage != "" {
		if parsed, err := strconv.Atoi(rawPage); err == nil && parsed > 0 {
			page = parsed
		}
	}
	limit := 20
	if rawLimit := r.URL.Query().Get("limit"); rawLimit != "" {
		if parsed, err := strconv.Atoi(rawLimit); err == nil && parsed > 0 && parsed <= 100 {
			limit = parsed
		}
	}
	skip := int64((page - 1) * limit)

	messagesCol, err := api.MessagesCollection(r.Context())
	if err != nil {
		log.Printf("connect to database while reading messages: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error in getting messages"))
		return
	}

	filter := bson.M{"recipientId": userID}
	total, err := messagesCol.CountDocuments(r.Context(), filter)
	if err != nil {
		log.Printf("count inbox messages: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error in getting messages"))
		return
	}

	findOpts := options.Find().
		SetSort(bson.D{{Key: "createdAt", Value: -1}}).
		SetSkip(skip).
		SetLimit(int64(limit))

	cursor, err := messagesCol.Find(r.Context(), filter, findOpts)
	if err != nil {
		log.Printf("read inbox messages: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error in getting messages"))
		return
	}
	defer cursor.Close(r.Context())

	messages := make([]api.StoredMessage, 0)
	if err := cursor.All(r.Context(), &messages); err != nil {
		log.Printf("decode inbox messages: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error in getting messages"))
		return
	}

	api.Respond(w, http.StatusOK, map[string]any{
		"success":  true,
		"messages": messages,
		"page":     page,
		"limit":    limit,
		"total":    total,
		"hasMore":  skip+int64(len(messages)) < total,
	})
}
