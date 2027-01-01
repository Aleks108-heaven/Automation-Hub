#!/usr/bin/env sh
# Rebuild automation-hub.html from the sources. Kept as a shortcut; the work happens in tools/build-hub.js.
exec node "$(dirname "$0")/../../tools/build-hub.js" "$@"
