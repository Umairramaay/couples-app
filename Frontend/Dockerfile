# Multi-stage build for React frontend
# Stage 1: Build
FROM node:20-alpine AS build

WORKDIR /app

# Copy package files
COPY package.json package-lock.json* yarn.lock* ./

# Install dependencies
RUN if [ -f yarn.lock ]; then yarn install; else npm ci; fi

# Copy source code
COPY . .

# Copy nginx config for production stage
COPY nginx.conf /tmp/nginx.conf

# Build application
ARG ENVIRONMENT=development
ARG VITE_API_URL=http://localhost:8000/api

ENV VITE_API_URL=${VITE_API_URL}
ENV NODE_ENV=${ENVIRONMENT}

RUN npm run build

# Stage 2: Development (with hot reload)
FROM node:20-alpine AS development

WORKDIR /app

COPY package.json package-lock.json* yarn.lock* ./

RUN if [ -f yarn.lock ]; then yarn install; else npm ci; fi

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev"]

# Stage 3: Production (serve with nginx)
FROM nginx:alpine AS production

# Copy nginx config from build stage
COPY --from=build /tmp/nginx.conf /etc/nginx/conf.d/default.conf

# Copy built app from build stage
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD wget --quiet --tries=1 --spider http://localhost:80 || exit 1

CMD ["nginx", "-g", "daemon off;"]
