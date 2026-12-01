.PHONY: help install dev test test-db test-db-stop typecheck build start up down logs apk clean

help: ## Affiche cette aide
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "}; {printf "  make %-10s %s\n", $$1, $$2}'

.env:
	cp .env.example .env
	@echo ".env créé depuis .env.example : remplacez les valeurs avant un déploiement"

install: ## Installe les dépendances
	npm ci

dev: ## Lance le serveur en local avec rechargement (http://localhost:8080/docs)
	npm run dev

test: ## Lance les tests ; ceux de la base sont ignorés sans TEST_DATABASE_URL
	npm test

test-db: ## Démarre un PostgreSQL jetable pour les tests de la base (127.0.0.1:54329)
	docker run --rm -d --name area-test-db -e POSTGRES_PASSWORD=test -p 127.0.0.1:54329:5432 postgres:18-alpine
	@echo "Puis : TEST_DATABASE_URL=postgres://postgres:test@127.0.0.1:54329/postgres npm test"

test-db-stop: ## Arrête et supprime le PostgreSQL de test
	docker stop area-test-db

typecheck: ## Vérifie les types TypeScript
	npm run typecheck

build: ## Compile le serveur dans dist/
	npm run build

start: build ## Lance le serveur compilé
	npm start

up: .env ## Construit et démarre la stack Docker Compose
	docker compose up -d --build

down: ## Arrête la stack Docker Compose
	docker compose down

logs: ## Affiche les logs de la stack
	docker compose logs -f

apk: ## Copie l'APK produit dans ./client.apk
	docker compose cp mobile:/out/client.apk ./client.apk

clean: ## Supprime les fichiers générés
	rm -rf dist coverage
