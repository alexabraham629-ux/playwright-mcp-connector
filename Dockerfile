FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev && npx playwright install --with-deps chromium && rm -rf /var/lib/apt/lists/*
COPY gateway.js ./
ENV PORT=10000
EXPOSE 10000
CMD ["node", "gateway.js"]
