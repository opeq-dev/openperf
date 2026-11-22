ARG NODE_VERSION=22

FROM node:${NODE_VERSION}-slim

WORKDIR /app

COPY --from=sdk openperf-sdk.tgz /sdk/openperf-sdk.tgz
COPY package.json ./
RUN npm pkg set dependencies.@openperf/sdk=file:/sdk/openperf-sdk.tgz \
  && npm install --omit=dev --no-audit --no-fund

COPY *.ts ./

ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "--import", "./instrument.ts", "app.ts"]
