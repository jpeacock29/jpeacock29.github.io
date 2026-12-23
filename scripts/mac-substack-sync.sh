#!/bin/zsh
# Copies new Substack posts into this site and pushes them, from Jacob's Mac.
#
# Substack refuses its feed to GitHub's servers (403 Forbidden), so the copy runs here
# instead, once a day, from the launch agent in scripts/com.jacobpeacock.substack-sync.plist.
# It only ever commits src/content/writing/, and stands aside (logging why) when the
# repository is in a state it shouldn't touch. Log: ~/Library/Logs/substack-sync.log
set -eu
export PATH=/opt/homebrew/bin:/usr/bin:/bin
cd "${0:A:h}/.."

log() { print -r -- "$(date '+%Y-%m-%d %H:%M') $*"; }

if [[ "$(git branch --show-current)" != main ]]; then
  log "Skipped: not on main."; exit 0
fi
if [[ -n "$(git status --porcelain src/content/writing)" ]]; then
  log "Skipped: src/content/writing has uncommitted changes of your own."; exit 0
fi
git fetch -q origin
if [[ -n "$(git rev-list origin/main..main)" ]]; then
  log "Skipped: main has commits that aren't pushed yet, and this would push them too."; exit 0
fi
git merge -q --ff-only origin/main

npm run -s sync-substack

if [[ -n "$(git status --porcelain src/content/writing)" ]]; then
  git add src/content/writing
  git commit -q -m "Copy new Substack posts"
  git push -q
  log "Copied new or updated posts and pushed them."
else
  log "No new posts."
fi
