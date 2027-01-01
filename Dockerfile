FROM node:26-slim AS build
WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# Installs the pnpm version named in package.json
RUN npm install --global "$(node -p 'require("./package.json").packageManager')"
RUN pnpm install --frozen-lockfile

COPY . .
# Downloads the route lists, so it needs the transport APIs to be up
RUN pnpm build && pnpm prune --prod

FROM node:26-slim
ENV NODE_ENV=production
WORKDIR /app

COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
# The bot refreshes dist/data/routes.json every 12 hours
COPY --from=build --chown=node:node /app/dist ./dist

USER node
CMD ["node", "--enable-source-maps", "--trace-warnings", "dist/src/app.js"]
