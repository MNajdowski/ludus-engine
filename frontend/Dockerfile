# Use a lightweight Node.js image
FROM node:25-alpine

# Set the working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application
COPY . .

# Expose the default Vite port
EXPOSE 5173

# Start the Vite development server and expose it to the Docker network
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]