ARG NODE_VERSION=22

FROM node:${NODE_VERSION}-slim AS build

WORKDIR /app

COPY --from=sdk openperf-sdk.tgz /sdk/openperf-sdk.tgz
COPY package.json ./
RUN npm pkg set dependencies.@openperf/sdk=file:/sdk/openperf-sdk.tgz \
  && npm install --no-audit --no-fund

COPY index.html ./
COPY src src
RUN npx vite build --sourcemap

FROM nginx:1.31-alpine

COPY --from=build /app/dist /usr/share/nginx/html
RUN find /usr/share/nginx/html -name '*.map' -delete

EXPOSE 80
