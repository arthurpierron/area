.PHONY: help install dev test typecheck build start up down logs apk clean

help: ## Affiche cette aide
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "}; {printf "  make %-10s %s\n", $$1, $$2}'

.env:
	cp .env.example .env
	@echo ".env créé depuis .env.example : remplacez les valeurs avant un déploiement"

install: ## Installe les dépendances
	npm ci

dev: ## Lance le serveur en local avec rechargement (http://localhost:8080/docs)
	npm run dev

test: ## Lance les tests
	npm test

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
