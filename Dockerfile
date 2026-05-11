FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install build dependencies for better-sqlite3
RUN apk add --no-cache python3 make g++ 

# Install dependencies
RUN npm ci --only=production

# Remove build dependencies to keep the image slim
RUN apk del python3 make g++

# Copy source code
COPY . .

# Set environment to production
ENV NODE_ENV=production

# Create data directory and set permissions
RUN mkdir -p /app/data && chown node:node /app/data

# Run as non-root user
USER node

# Expose port
EXPOSE 3000

# Start application
CMD ["npm", "start"]
