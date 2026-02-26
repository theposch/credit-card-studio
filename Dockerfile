FROM node:22-alpine AS base
WORKDIR /app

FROM base AS test
COPY package*.json ./
COPY . .
RUN npm ci
ENTRYPOINT ["npm", "test"]

FROM base AS build
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runtime
RUN npm install -g serve
WORKDIR /app
COPY --from=build /app/dist ./dist
EXPOSE 8080
CMD ["serve", "-s", "dist", "-l", "8080"]
