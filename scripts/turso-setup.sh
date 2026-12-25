#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

echo "=== Turso setup ==="
read -r -p "URL базы (libsql://...): " URL
read -r -s -p "Auth token (eyJ...): " TOKEN
echo

case "$URL" in
  libsql://*) ;;
  *) echo "!! URL должен начинаться с libsql://"; exit 1 ;;
esac
[ -n "$TOKEN" ] || { echo "!! Токен пустой"; exit 1; }

cp -f .env .env.bak

if grep -q '^TURSO_DATABASE_URL=' .env; then
  sed -i "s|^TURSO_DATABASE_URL=.*|TURSO_DATABASE_URL=$URL|" .env
else
  echo "TURSO_DATABASE_URL=$URL" >> .env
fi
if grep -q '^TURSO_AUTH_TOKEN=' .env; then
  sed -i "s|^TURSO_AUTH_TOKEN=.*|TURSO_AUTH_TOKEN=$TOKEN|" .env
else
  echo "TURSO_AUTH_TOKEN=$TOKEN" >> .env
fi

echo "-> .env обновлён (бэкап: .env.bak)"
echo "-> применяю схему"
TURSO_DATABASE_URL="$URL" TURSO_AUTH_TOKEN="$TOKEN" node --env-file=.env scripts/db-init.mjs
echo "-> заливаю контент"
TURSO_DATABASE_URL="$URL" TURSO_AUTH_TOKEN="$TOKEN" node --env-file=.env scripts/db-seed.mjs
echo "-> проверяю"
TURSO_DATABASE_URL="$URL" TURSO_AUTH_TOKEN="$TOKEN" node --env-file=.env -e '
import("@libsql/client").then(async ({ createClient }) => {
  const c = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN });
  for (const t of ["baths", "bath_prices", "pages", "users"]) {
    const r = await c.execute("select count(*) as n from " + t);
    console.log("  " + t + " = " + r.rows[0].n);
  }
}).catch(e => { console.error("ПРОВЕРКА УПАЛА:", e.message); process.exit(1); });
'
echo
echo "=== ГОТОВО. База заполнена. ==="
