#!/bin/bash
# Usage: bash deploy.sh
# Run on the server to deploy/update EduSmart
set -e

APP_DIR="/var/www/edusmart"

if [ -d "$APP_DIR/.git" ]; then
  echo "Pulling latest changes..."
  cd $APP_DIR && git pull origin main
else
  echo "ERROR: Run initial setup first (clone the repo manually)"
  exit 1
fi

cd $APP_DIR

npm install --legacy-peer-deps
npx prisma generate
npx prisma db push
npm run build

pm2 restart edusmart 2>/dev/null || pm2 start npm --name edusmart -- start -- -p 3001
pm2 save

echo "✅ Deploy complete! Running at http://$(curl -s ifconfig.me):3001"
