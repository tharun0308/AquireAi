.PHONY: up down build seed logs frontend backend clean

## Start all services with Docker
up:
	docker compose up --build

## Start in background
up-d:
	docker compose up --build -d

## Stop all services
down:
	docker compose down

## Stop and remove volumes (fresh start)
clean:
	docker compose down -v --remove-orphans

## View logs
logs:
	docker compose logs -f

## Backend only (local dev, no Docker)
backend:
	cd backend && uvicorn app.main:app --reload --port 8000

## Frontend only (local dev, no Docker)
frontend:
	cd frontend && npm run dev

## Install frontend deps
install-fe:
	cd frontend && npm install

## Install backend deps
install-be:
	cd backend && pip install -r requirements.txt

## Seed demo data
seed:
	cd backend && python seed.py

## Open API docs
docs:
	open http://localhost:8000/api/docs

## Run backend tests
test-be:
	cd backend && python -m pytest tests/ -v

## Format backend code
format:
	cd backend && black app/ && isort app/

## Check backend types
typecheck:
	cd frontend && npx tsc --noEmit
