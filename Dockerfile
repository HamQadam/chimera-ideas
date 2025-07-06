# ---- Stage 1: The Build Environment ----
# Use an official, lightweight Node.js image.
# Pinning the version ensures consistent builds across all environments.
FROM node:18-lts-alpine AS builder

ARG BUILD_COMMAND=build

# Set the working directory inside the container.
WORKDIR /app

# Copy package.json and the lock file first.
# This leverages Docker's layer caching. As long as these files don't change,
# Docker won't need to re-run 'npm install', making subsequent builds much faster.
COPY package.json ./
# If using yarn or pnpm, uncomment the relevant line below:
# COPY package.json yarn.lock ./
# COPY package.json pnpm-lock.yaml ./


# Install dependencies. Use the command corresponding to your package manager.
RUN npm install
# RUN yarn install
# RUN pnpm install

# Now, copy the rest of the source code.
COPY . .

# Build the application for production. This command creates the 'dist' folder.
# Vite automatically uses variables from .env.production by default.
RUN npm run ${BUILD_COMMAND}

# ---- Stage 2: The Production Environment ----
# Use a lightweight and optimized web server (Nginx) to serve the static files.
FROM nginx:1.25-alpine

# Copy the built static assets from the 'builder' stage to Nginx's default hosting directory.
COPY --from=builder /app/dist /usr/share/nginx/html

# (Optional but Recommended) Copy a custom Nginx configuration file.
# This is necessary for proper client-side routing (e.g., with React Router).
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80 to allow traffic to the web server.
EXPOSE 80

# Command to run Nginx in the foreground when the container starts.
CMD ["nginx", "-g", "daemon off;"]