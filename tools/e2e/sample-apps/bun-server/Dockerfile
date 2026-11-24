ARG BUN_VERSION=1.4.5

FROM oven/bun:${BUN_VERSION}-slim

WORKDIR /app

COPY --from=sdk openperf-sdk.tgz /sdk/openperf-sdk.tgz
COPY package.json ./
RUN bun -e 'const file = Bun.file("package.json"); const manifest = await file.json(); manifest.dependencies["@openperf/sdk"] = "file:/sdk/openperf-sdk.tgz"; await Bun.write(file, JSON.stringify(manifest));' \
  && bun install --production

COPY bunfig.toml *.ts ./

ENV NODE_ENV=production
EXPOSE 3000
CMD ["bun", "app.ts"]
