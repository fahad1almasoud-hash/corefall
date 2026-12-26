#!/bin/bash
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Install Node.js 22.13+ from https://nodejs.org"; read -r; exit; }
(sleep 1; open http://localhost:8080) &
node --no-warnings dist/server.mjs
