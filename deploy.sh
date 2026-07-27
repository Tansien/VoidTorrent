#!/bin/sh
set -eu

test -z "$(git status --porcelain)"
revision=$(git rev-parse --verify HEAD)
export VOIDTORRENT_REVISION=$revision

docker compose up --detach --build --wait --wait-timeout 60 qbit

test "$(docker inspect --format '{{ index .Config.Labels "org.opencontainers.image.revision" }}' voidtorrent-qbit)" = "$revision"
docker compose exec --no-TTY qbit curl --fail --silent http://127.0.0.1:8080/revision.txt | grep -Fx "$revision"
docker compose exec --no-TTY qbit grep -Fx 'WebUI\AlternativeUIEnabled=true' /config/qBittorrent/qBittorrent.conf
docker compose exec --no-TTY qbit grep -Fx 'WebUI\RootFolder=/vuetorrent' /config/qBittorrent/qBittorrent.conf
