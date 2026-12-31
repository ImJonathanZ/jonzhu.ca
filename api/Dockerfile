# Build from the repo root:  docker build -f api/Dockerfile -t jonzhu-spotify .
FROM node:24-alpine
WORKDIR /app
COPY api/handler.ts api/server.ts ./api/
ENV PORT=8787
EXPOSE 8787
USER node
CMD ["node", "api/server.ts"]
