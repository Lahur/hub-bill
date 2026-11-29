# AWS Lambda image (container-image function behind a Lambda Function URL).
#
# Same app as the root Dockerfile, plus the AWS Lambda Web Adapter extension, which
# turns Lambda invocations into plain HTTP requests against the Nest server on $PORT -
# no handler code needed. Must be built for linux/amd64: Puppeteer's bundled Chrome
# has no linux/arm64 build.
#
#   docker build --platform linux/amd64 -f docker/lambda.Dockerfile -t hub-bill:lambda .
FROM node:20-bookworm-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
ENV PUPPETEER_SKIP_DOWNLOAD=true
RUN npm ci

COPY tsconfig.json tsconfig.build.json nest-cli.json ./
COPY src src
RUN npm run build

FROM node:20-bookworm-slim
WORKDIR /app

COPY --from=public.ecr.aws/awsguru/aws-lambda-adapter:0.9.1 /lambda-adapter /opt/extensions/lambda-adapter

# Shared libs required by puppeteer's bundled Chromium (used by ReportsService for PDF generation).
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
       ca-certificates fonts-liberation libasound2 libatk-bridge2.0-0 libatk1.0-0 \
       libcups2 libdbus-1-3 libdrm2 libgbm1 libgtk-3-0 libnspr4 libnss3 \
       libx11-xcb1 libxcomposite1 libxdamage1 libxfixes3 libxkbcommon0 \
       libxrandr2 xdg-utils libu2f-udev libvulkan1 wget unzip tini \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
ENV PUPPETEER_CACHE_DIR=/app/.cache/puppeteer
RUN npm ci --omit=dev

COPY --from=build /app/dist ./dist

# Lambda runs the image as its own non-root user with a read-only filesystem except
# /tmp, so everything under /app only needs to be world-readable (npm's default), and
# HOME must point somewhere writable for Chromium.
ENV NODE_ENV=production \
    PORT=3000 \
    HOME=/tmp \
    AWS_LWA_PORT=3000 \
    AWS_LWA_READINESS_CHECK_PATH=/

ENTRYPOINT ["tini", "--"]
CMD ["node", "dist/main"]
