#!/bin/bash
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Install Node.js 22.13+ from https://nodejs.org"; read -r; exit; }
npx --yes wrangler@4 login && npx --yes wrangler@4 deploy
read -r
