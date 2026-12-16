#!/bin/bash
# Requires Node.js 18+ already installed.
set -e

cd "$(dirname "$0")"

echo "[+] Installing dependencies..."
npm install

echo "[+] Starting the app..."
node index.js
