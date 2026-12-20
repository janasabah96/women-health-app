#!/usr/bin/env bash
# Uploads server/coach-worker.js as the Cloudflare Worker «girlycare-coach-api» (Workers AI + a SQLite Durable Object)
# and turns on its workers.dev address. Needs a Cloudflare API token with Workers Scripts edit (CLOUDFLARE_API_TOKEN),
# or a proxy that adds it. Usage: scripts/deploy-coach-api.sh [first]   ("first" also creates the Durable Object class)
set -euo pipefail
cd "$(dirname "$0")/.."
ACCOUNT=${CLOUDFLARE_ACCOUNT_ID:-7497419d0dce8005fff207d429b1e503}
NAME=girlycare-coach-api
AUTH=()
[ -n "${CLOUDFLARE_API_TOKEN:-}" ] && AUTH=(-H "Authorization: Bearer $CLOUDFLARE_API_TOKEN")
MIGRATION=''
[ "${1:-}" = first ] && MIGRATION=', "migrations": { "new_tag": "v1", "new_sqlite_classes": ["Hub"] }'
META=$(mktemp)
cat > "$META" <<JSON
{ "main_module": "worker.js", "compatibility_date": "2026-11-01",
  "bindings": [ { "type": "ai", "name": "AI" }, { "type": "durable_object_namespace", "name": "HUB", "class_name": "Hub" } ]$MIGRATION }
JSON
curl -sS -X PUT "https://api.cloudflare.com/client/v4/accounts/$ACCOUNT/workers/scripts/$NAME" "${AUTH[@]}" \
  -F "metadata=@$META;type=application/json" \
  -F "worker.js=@server/coach-worker.js;filename=worker.js;type=application/javascript+module" | python3 -c "import sys,json;d=json.load(sys.stdin);print('upload', d['success'], d.get('errors'))"
curl -sS -X POST "https://api.cloudflare.com/client/v4/accounts/$ACCOUNT/workers/scripts/$NAME/subdomain" "${AUTH[@]}" \
  -H 'Content-Type: application/json' -d '{"enabled":true,"previews_enabled":false}' | python3 -c "import sys,json;d=json.load(sys.stdin);print('workers.dev', d['success'], d.get('errors'))"
rm -f "$META"
echo "https://$NAME.girlycare.workers.dev"
