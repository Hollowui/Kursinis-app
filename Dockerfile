FROM node:22-alpine AS frontend-build

WORKDIR /app/frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build


FROM node:22-alpine AS backend-dependencies

WORKDIR /app/backend

COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev


FROM node:22-alpine AS backend-test

WORKDIR /app/backend

COPY backend/package.json backend/package-lock.json ./
RUN npm ci

COPY backend/src ./src
COPY backend/vitest.config.js ./vitest.config.js

CMD ["npm", "run", "test:mongo"]


FROM node:22-alpine AS application

WORKDIR /app

ENV NODE_ENV=production

COPY --chown=node:node backend/package.json ./backend/package.json
COPY --chown=node:node backend/src ./backend/src
COPY --chown=node:node --from=backend-dependencies /app/backend/node_modules ./backend/node_modules
COPY --chown=node:node --from=frontend-build /app/frontend/dist ./frontend/dist

USER node

EXPOSE 3000

CMD ["node", "backend/src/server.js"]
