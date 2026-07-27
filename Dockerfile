ARG VOIDTORRENT_REVISION=development

FROM node:24-alpine@sha256:a0b9bf06e4e6193cf7a0f58816cc935ff8c2a908f81e6f1a95432d679c54fbfd AS build
ARG VOIDTORRENT_REVISION
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build \
    && printf '%s\n' "$VOIDTORRENT_REVISION" > vuetorrent/public/revision.txt

FROM lscr.io/linuxserver/qbittorrent:latest@sha256:b024436f8ca665d16d9a997d26fd27fdf867ee5566ba09f32764e7b2976d3e02
ARG VOIDTORRENT_REVISION
LABEL org.opencontainers.image.revision="$VOIDTORRENT_REVISION"
COPY --from=build --chmod=555 /src/vuetorrent /vuetorrent
COPY --chmod=755 container/99-voidtorrent /custom-cont-init.d/99-voidtorrent
