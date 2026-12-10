
# Build the React application
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .

ARG REACT_APP_API_BASE_URL=http://localhost:3008/api
ENV REACT_APP_API_BASE_URL=${REACT_APP_API_BASE_URL}

RUN npm run build

# Prepare the Nginx configuration
FROM alpine:3.22 AS nginx-config
RUN mkdir -p /etc/nginx/conf.d
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Minimal Chainguard Nginx runtime
FROM cgr.dev/chainguard/nginx:latest

COPY --from=build /app/build /usr/share/nginx/html

# Replace the base image's entire conf.d directory
COPY --from=nginx-config /etc/nginx/conf.d/ /etc/nginx/conf.d/

EXPOSE 8080
COPY nginx-main.conf /etc/nginx/nginx.conf
