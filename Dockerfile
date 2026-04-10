FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source code
COPY . .

# Expose Vite dev server port
EXPOSE 5173

# Run Vite with host flag so it's accessible outside the container
CMD ["npm", "run", "dev", "--", "--host"]
