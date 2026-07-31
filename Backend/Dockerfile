FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./

RUN if [ -f package-lock.json ]; then \
      npm ci --only=production || npm install --only=production; \
    else \
      npm install --only=production; \
    fi

COPY . .

EXPOSE 44000

CMD ["node", "index.js"]
