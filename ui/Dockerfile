# Multi-arch (amd64 + arm64, Raspberry Pi): docker buildx build --platform linux/arm64,linux/amd64 -f ui/Dockerfile .
FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY ui/nginx.conf /etc/nginx/conf.d/default.conf
COPY ui/mock/ /usr/share/nginx/html/
EXPOSE 3000
HEALTHCHECK CMD wget -qO /dev/null http://127.0.0.1:3000/ || exit 1
