package route

import (
	"context"
	"net/http"
	"time"

	"github.com/itsminar/mystery-message/src/app/api/internal/api"
	"go.mongodb.org/mongo-driver/v2/mongo/readpref"
)

func GET(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
	defer cancel()

	db, err := api.Database(ctx)
	if err != nil {
		api.Respond(w, http.StatusServiceUnavailable, map[string]any{
			"status": "unhealthy",
			"db":     "disconnected",
		})
		return
	}
	if err := db.Client().Ping(ctx, readpref.Primary()); err != nil {
		api.Respond(w, http.StatusServiceUnavailable, map[string]any{
			"status": "unhealthy",
			"db":     "unreachable",
		})
		return
	}

	api.Respond(w, http.StatusOK, map[string]any{
		"status": "ok",
		"db":     "connected",
	})
}
