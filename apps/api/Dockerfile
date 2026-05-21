FROM node:20-alpine AS base
WORKDIR /app
RUN npm install -g npm@latest

FROM base AS deps
COPY package.json package-lock.json turbo.json ./
COPY apps/api/package.json ./apps/api/
COPY packages/types/package.json ./packages/types/
RUN npm ci --workspace=apps/api --workspace=packages/types

FROM deps AS build
COPY . .
RUN npm run build --workspace=packages/types
RUN npm run build --workspace=apps/api

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/apps/api/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/api/package.json ./package.json
EXPOSE 5000
CMD ["node", "dist/server.js"]
