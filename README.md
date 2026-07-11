Run locally

psql -U {os_username} -d postgres
CREATE DATABASE "chapter-node-recommender";

# 1. Start Postgres

docker compose up -d

# 2. Set up env

cp .env.example .env

# 3. Run migrations

pnpm exec prisma migrate dev --name init

# 4. Start the dev server

pnpm dev

Then test with curl:

curl -X POST http://localhost:3001/api/recommendations \
 -H "Content-Type: application/json" \
 -d '{
"library": [
{
"id": "1",
"title": "Thinking, Fast and Slow",
"author": "Daniel Kahneman",
"status": "READING",
"subjects": ["psychology", "decision making", "behavioral economics"]
}
],
"limit": 5
}'

Hosting
Three realistic options ordered from least to most work:
Railway (fastest path)
Best for prototypes. One-click GitHub deploy, built-in Postgres add-on.

Railway (fastest path)

1. Push the repo to GitHub
2. Create a project on railway.app, deploy from your repo
3. Add a Postgres plugin in the same project
4. Copy the DATABASE_URL from the plugin into your service's env vars
5. Set OPEN_LIBRARY_USER_AGENT to your real contact info
6. Railway auto-detects the Dockerfile and builds

Run the migration once after deploy via Railway's CLI:
railway run pnpm exec prisma migrate deploy

Fly.io (more control, still simple):
fly launch # generates fly.toml from your Dockerfile
fly postgres create # provisions a managed Postgres instance
fly postgres attach # sets DATABASE_URL automatically
fly secrets set OPEN_LIBRARY_USER_AGENT="ChapterNode/0.1 (you@example.com)"
fly deploy

Plain VPS with Docker (most control):

# On the server

git clone your-repo && cd chapternode-recommender
docker compose up -d # runs Postgres
docker build -t recommender .
docker run -d --name recommender \
 --env-file .env \
 -p 3001:3001 \
 --network host \
 recommender

# DEPLOY

# 1. Push the recommender API to GitHub

# 2. Go to dashboard.render.com > New > Web Service

# Connect your GitHub repo

# Render auto-detects the Dockerfile

# 3. Set environment variables:

# DATABASE_URL = your Neon connection string

# OPEN_LIBRARY_USER_AGENT = ChapterNode/0.1 (you@example.com)

# 4. Deploy

# Render builds the Docker image and starts the service

# You get a URL like https://chapternode-recommender.onrender.com

# 5. Run the initial Prisma migration

# In Render Shell (or locally pointing at Neon):

# npx prisma migrate deploy
