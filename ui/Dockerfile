# Multi-arch (amd64 + arm64, Raspberry Pi): docker buildx build --platform linux/arm64,linux/amd64 -f ui/Dockerfile .
# Plain `docker build` (also without buildx) must work, so the node stage has no --platform pin.

# 1. Build: lint (warnings are errors), tests and the production build. A failure here means no image.
FROM node:22-alpine AS build
WORKDIR /app
COPY ui/web/package.json ui/web/package-lock.json ./
RUN npm ci
COPY ui/web/ ./
RUN npm run lint && npm test -- --run && npm run build

# 2. Runtime image, non-root, port 3000.
FROM nginxinc/nginx-unprivileged:1.31-alpine3.24 AS runtime
# Patch the Alpine packages that have a fixed version (Trivy gate), then drop back to the non-root user.
USER root
RUN apk upgrade --no-cache
USER 101
COPY ui/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 3000
HEALTHCHECK CMD wget -qO /dev/null http://127.0.0.1:3000/ || exit 1

# 3. Smoke test in the real runtime image: valid nginx config, the app is there, every URL in index.html is relative.
FROM runtime AS selftest
RUN nginx -t && test -s /usr/share/nginx/html/index.html \
 && ! grep -Eq '(src|href)="/' /usr/share/nginx/html/index.html \
 && ! grep -Eq 'url\(/' /usr/share/nginx/html/assets/*.css \
 && echo ok > /tmp/selftest-ok

# 4. Final image. Copying the selftest result makes this stage depend on it, so a failed smoke test leaves no image.
FROM runtime
COPY --from=selftest /tmp/selftest-ok /tmp/selftest-ok
