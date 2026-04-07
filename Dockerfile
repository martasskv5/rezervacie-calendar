# Copy to rezervacie-calendar/Dockerfile
FROM nginx:1.29-alpine

COPY docker/nginx/static.conf /etc/nginx/conf.d/default.conf
COPY dist/rezervacie-calendar/browser/ /usr/share/nginx/html/

EXPOSE 8080
