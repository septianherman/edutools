FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

CMD ["sh", "-c", "npm run dev -- --host 0.0.0.0 & npx wrangler dev --ip 0.0.0.0"]
