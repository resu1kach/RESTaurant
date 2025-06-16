#!/bin/bash

# Download and install nvm:
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash

# in lieu of restarting the shell
\. "$HOME/.nvm/nvm.sh"

# Download and install Node.js:
nvm install 24

# Verify the Node.js version:
node -v # Should print "v24.2.0".
nvm current # Should print "v24.2.0".

# Verify npm version:
npm -v # Should print "11.3.0".

# Navigate to the current script's directory (safe for cron or relative calls)
cd "$(dirname "$0")"

echo "[+] Installing dependencies..."
npm install dotenv express mongoose bcrypt bcryptjs jsonwebtoken

if [ $? -ne 0 ]; then
  echo "[-] npm install failed. Exiting."
  exit 1
fi

echo "[+] Starting the app..."
node index.js