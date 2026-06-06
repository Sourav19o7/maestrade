FROM node:20-alpine
WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev

COPY server.js ./
# The manifest is mounted/copied in via compose so the backend can read it.
ENV PORT=4000
EXPOSE 4000
CMD ["node", "server.js"]
