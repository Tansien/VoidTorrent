#!/bin/sh
set -eu

directory=$(mktemp -d)
trap 'rm -rf "$directory"' EXIT
config="$directory/qBittorrent.conf"

cat > "$config" <<'EOF'
[Preferences]
WebUI\AlternativeUIEnabled=false
WebUI\RootFolder=/vuetorrent-old
[RSS]
AutoDownloader\EnableProcessing=false
EOF

QBITTORRENT_CONFIG="$config" ./container/99-voidtorrent
QBITTORRENT_CONFIG="$config" ./container/99-voidtorrent

test "$(grep -Fxc 'WebUI\AlternativeUIEnabled=true' "$config")" -eq 1
test "$(grep -Fxc 'WebUI\RootFolder=/vuetorrent' "$config")" -eq 1
grep -Fx '[RSS]' "$config" >/dev/null
