FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Set environment to production
ENV NODE_ENV=production

# Run as non-root user
USER node

# Expose port
EXPOSE 3000

# Start application
CMD ["npm", "start"]
