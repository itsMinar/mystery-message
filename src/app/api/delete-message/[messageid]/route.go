package route

import (
	"log"
	"net/http"

	"github.com/itsminar/mystery-message/src/app/api/internal/api"
	"go.mongodb.org/mongo-driver/v2/bson"
)

func DELETE(w http.ResponseWriter, r *http.Request) {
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
	messageID, err := api.ObjectID(r.PathValue("messageid"))
	if err != nil {
		api.Respond(w, http.StatusNotFound, api.ErrorPayload("Message not found or Already deleted"))
		return
	}
	collection, err := api.Collection(r.Context())
	if err != nil {
		log.Printf("connect to database while deleting message: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error in Deleting message"))
		return
	}
	result, err := collection.UpdateOne(r.Context(), bson.M{"_id": userID}, bson.M{
		"$pull": bson.M{"messages": bson.M{"_id": messageID}},
	})
	if err != nil {
		log.Printf("delete inbox message: %v", err)
		api.Respond(w, http.StatusInternalServerError, api.ErrorPayload("Error in Deleting message"))
		return
	}
	if result.ModifiedCount == 0 {
		api.Respond(w, http.StatusNotFound, api.ErrorPayload("Message not found or Already deleted"))
		return
	}
	api.Respond(w, http.StatusOK, map[string]any{
		"success": true, "message": "Message Deleted Successfully",
	})
}
