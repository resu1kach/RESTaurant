#!/bin/bash

# Navigate to the current script's directory (safe for cron or relative calls)
cd "$(dirname "$0")"

echo "[+] Installing dependencies..."
npm install dotenv express mongoose bcrypt jsonwebtoken

if [ $? -ne 0 ]; then
  echo "[-] npm install failed. Exiting."
  exit 1
fi

echo "[+] Starting the app..."
node index.js