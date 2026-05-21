FROM node:20-alpine AS base
WORKDIR /app
RUN npm install -g npm@latest

FROM base AS deps
COPY package.json package-lock.json turbo.json ./
COPY apps/admin/package.json ./apps/admin/
COPY packages/types/package.json ./packages/types/
RUN npm ci --workspace=apps/admin --workspace=packages/types

FROM deps AS build
COPY . .
RUN npm run build --workspace=packages/types
RUN npm run build --workspace=apps/admin

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/apps/admin/.next/standalone ./
COPY --from=build /app/apps/admin/.next/static ./apps/admin/.next/static
EXPOSE 3002
CMD ["node", "apps/admin/server.js"]
