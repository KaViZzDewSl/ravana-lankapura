#!/bin/bash
# bash tools/deploy.sh login|preview|main : puts the game on Cloudflare (the Kavizz Edits account). The login is kept apart from the one of Legend of Sri Lanka, in ~/.ravana-deploy
set -e -o pipefail; cd "$(dirname "$0")/.."; export XDG_CONFIG_HOME="$HOME/.ravana-deploy" WRANGLER_SEND_METRICS=false WRANGLER_HIDE_BANNER=true CLOUDFLARE_AUTH_USE_KEYRING=false CLOUDFLARE_ACCOUNT_ID="${CLOUDFLARE_ACCOUNT_ID:?set your own account id}"; mkdir -p "$XDG_CONFIG_HOME"; W="$HOME/.legend-deploy/node_modules/.bin/wrangler"
case "$1" in
  login) "$W" login --browser=false --scopes account:read user:read workers_scripts:write pages:write;;
  who) "$W" whoami;;
  preview|main) node build.mjs; cp online/_worker.js online/_routes.json online/_headers online/404.html dist/; rm -rf dist/about dist/admin; cp -r online/web/. dist/; [ -f dist/about/poster.webp ] || rm -rf dist/about/*.*; (cd online/room && "$W" deploy 2>&1 | tail -12); cd online/site; "$W" pages project list 2>/dev/null | grep -q ravana-lankapura || "$W" pages project create ravana-lankapura --production-branch main --force; "$W" pages deploy ../../dist --project-name ravana-lankapura --branch "$1" --commit-dirty=true 2>&1 | tail -4;;
  *) echo "say login, preview or main"; exit 1;;
esac
