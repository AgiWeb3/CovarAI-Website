#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

npm ci --include=dev
npm run db:migrate
npm run build

if pm2 describe covarai-website >/dev/null 2>&1; then
  pm2 reload covarai-website --update-env
else
  pm2 start dist-server/index.js --name covarai-website
fi

pm2 save
