# Docker Cheatsheet

> Quick reference for managing Docker containers and images.

## Docker Compose (The easiest way to work)

If you have a `docker-compose.yml` file, you rarely need to use raw `docker` commands.

```bash
# Start all services defined in the compose file in the background (-d)
docker compose up -d

# Stop all services
docker compose down

# Stop all services AND delete their data volumes (wipes the database!)
docker compose down -v

# View logs for all services (tail and follow)
docker compose logs -f

# View logs for a specific service
docker compose logs -f api

# Rebuild the images (run this if you changed package.json or Dockerfile)
docker compose up -d --build
```

## Images (The Blueprints)

```bash
# List all downloaded/built images on your machine
docker images

# Build an image from a Dockerfile in the current directory
docker build -t my-app-name:latest .

# Delete an image
docker rmi <image-id>

# Delete ALL unused images (great for freeing up disk space)
docker image prune -a
```

## Containers (The Running Apps)

```bash
# List all currently running containers
docker ps

# List ALL containers (including stopped ones)
docker ps -a

# Run a container from an image (mapping port 3000 to 3000)
docker run -p 3000:3000 -d my-app-name:latest

# Stop a running container
docker stop <container-id>

# Delete a stopped container
docker rm <container-id>
```

## Interacting with Containers

```bash
# Open a bash shell inside a running container (useful for debugging)
docker exec -it <container-id> /bin/sh

# (If the container is a database, you can run DB commands)
docker exec -it postgres-db psql -U user -d mydb
```

## System Cleanup (The "Nuke" Command)

When Docker has consumed 50GB of your hard drive and you just want to start over.

```bash
# DANGER: Stops and removes ALL containers, networks, and images not in use.
docker system prune -a --volumes
```
