FROM node:20-alpine

# Install Firebase CLI globally
RUN npm install -g firebase-tools

# Set working directory
WORKDIR /app

# Copy firebase.json for emulator configuration
COPY firebase.json ./

# Copy built functions
COPY dist/apps/functions ./dist/apps/functions

# Install production dependencies in the functions directory
WORKDIR /app/dist/apps/functions
RUN npm ci --only=production

# Return to app root
WORKDIR /app

# Expose Firebase Functions emulator port
EXPOSE 5001

# Start Firebase emulator
CMD ["firebase", "emulators:start", "--only", "functions", "--project", "dynamic-link-fe"]

