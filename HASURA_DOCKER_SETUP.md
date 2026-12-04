# Hasura Docker Setup

This guide explains how to run Hasura using the official Docker image with Docker Compose.

## Prerequisites

- Docker and Docker Compose installed on your system
- Ports 5432 (PostgreSQL), 8080 (Hasura), and 5001 (Functions) available

## Quick Start

1. **Set up environment variables** (optional):

   ```bash
   # Copy the example env file
   cp apps/hasura/.env-example apps/hasura/.env

   # Edit apps/hasura/.env and update values if needed
   ```

2. **Start the services**:

   ```bash
   docker-compose up -d
   ```

3. **Access Hasura Console**:

   - Open your browser and go to: http://localhost:8080/console
   - Use the admin secret from your `.env` file (default: `myadminsecretkey`)

4. **Apply migrations and metadata**:

   ```bash
   # Using Nx (recommended)
   nx apply hasura

   # Or using Hasura CLI directly
   cd apps/hasura/src
   hasura migrate apply
   hasura metadata apply
   ```

## Services

### PostgreSQL Database

- **Port**: 5432
- **Database**: `dynamic_link`
- **User**: `hasura`
- **Password**: `hasura`
- **Connection String**: `postgres://hasura:hasura@localhost:5432/dynamic_link`

### Hasura GraphQL Engine

- **Port**: 8080
- **GraphQL Endpoint**: http://localhost:8080/v1/graphql
- **Console**: http://localhost:8080/console
- **Admin Secret**: Set via `HASURA_GRAPHQL_ADMIN_SECRET` environment variable (default: `myadminsecretkey`)

### Firebase Functions

- **Port**: 5001
- **Base URL**: http://localhost:5001/dynamic-link-fe/us-central1
- **Functions**: Serves Firebase Cloud Functions via the Firebase emulator
- **Environment**: Requires Hasura and PostgreSQL to be running

## Configuration

### Environment Variables

You can customize the setup by creating a `.env` file in the root directory or setting environment variables:

```bash
# Hasura configuration
HASURA_GRAPHQL_ADMIN_SECRET=your-secret-key-here
HASURA_EVENT_SECRET=your-event-secret-here

# Functions configuration
HASURA_GRAPHQL_ENDPOINT=http://hasura:8080
STRIPE_SECRET_KEY=your-stripe-secret-key
STRIPE_WEBHOOK_SECRET=your-stripe-webhook-secret
GCLOUD_PROJECT=dynamic-link-fe
```

**Note**: The functions service uses `apps/functions/.secret.local` for local secrets. Make sure this file exists with the required secrets.

### Volumes

The following directories are mounted into the Hasura container:

- `./apps/hasura/src/migrations` → `/hasura-migrations`
- `./apps/hasura/src/metadata` → `/hasura-metadata`

## Common Commands

```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f hasura
docker-compose logs -f postgres
docker-compose logs -f functions

# View all logs
docker-compose logs -f

# Stop services
docker-compose down

# Stop and remove volumes (⚠️ deletes database data)
docker-compose down -v

# Restart a service
docker-compose restart hasura
docker-compose restart functions

# Rebuild and restart functions (after code changes)
docker-compose up -d --build functions

# Check service status
docker-compose ps
```

## Using Hasura CLI

To use the Hasura CLI with this Docker setup:

1. Set up your environment variables in `apps/hasura/.env`:

   ```bash
   HASURA_GRAPHQL_ENDPOINT=http://localhost:8080
   HASURA_GRAPHQL_ADMIN_SECRET=myadminsecretkey
   HASURA_GRAPHQL_DATABASE_URL=postgres://hasura:hasura@localhost:5432/dynamic_link
   ```

2. Run Hasura CLI commands from `apps/hasura/src`:
   ```bash
   cd apps/hasura/src
   hasura migrate apply
   hasura metadata apply
   hasura console
   ```

## Troubleshooting

### Port already in use

If ports 5432 or 8080 are already in use, you can modify the port mappings in `docker-compose.yml`:

```yaml
ports:
  - '5433:5432' # Use 5433 instead of 5432
  - '8081:8080' # Use 8081 instead of 8080
```

### Database connection issues

- Ensure PostgreSQL container is healthy: `docker-compose ps`
- Check PostgreSQL logs: `docker-compose logs postgres`
- Verify connection string matches the credentials in `docker-compose.yml`

### Migrations not applying

- Ensure migrations directory is correctly mounted
- Check Hasura logs: `docker-compose logs hasura`
- Verify metadata directory is correctly mounted

### Functions not starting

- Check functions logs: `docker-compose logs functions`
- Ensure the build completed successfully: `docker-compose build functions`
- Verify environment variables are set (especially secrets)
- Check that Hasura is accessible from the functions container
- Rebuild if you made code changes: `docker-compose up -d --build functions`

## Production Considerations

⚠️ **This setup is for development only!** For production:

1. Use strong, unique passwords for PostgreSQL
2. Set a secure `HASURA_GRAPHQL_ADMIN_SECRET`
3. Disable `HASURA_GRAPHQL_DEV_MODE`
4. Configure proper CORS settings
5. Use environment-specific configuration
6. Set up proper backup strategies for PostgreSQL
7. Consider using managed database services
