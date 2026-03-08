.PHONY: help install dev build start stop clean migrate seed studio test

help: ## Afficher l'aide
	@echo "Commandes disponibles:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

install: ## Installer les dépendances
	npm install

dev: ## Démarrer en mode développement
	npm run start:dev

build: ## Compiler le projet
	npm run build

start: ## Démarrer en mode production
	npm run start:prod

docker-up: ## Démarrer PostgreSQL
	docker-compose up -d

docker-down: ## Arrêter PostgreSQL
	docker-compose down

docker-logs: ## Voir les logs Docker
	docker-compose logs -f

prisma-generate: ## Générer le client Prisma
	npm run prisma:generate

migrate: ## Exécuter les migrations
	npm run prisma:migrate

migrate-reset: ## Réinitialiser la base de données
	npm run prisma:migrate reset

seed: ## Alimenter la base de données
	npm run prisma:seed

studio: ## Ouvrir Prisma Studio
	npm run prisma:studio

test: ## Lancer les tests
	npm run test

test-e2e: ## Lancer les tests e2e
	npm run test:e2e

lint: ## Vérifier le code
	npm run lint

format: ## Formater le code
	npm run format

clean: ## Nettoyer le projet
	rm -rf node_modules dist
	docker-compose down -v

setup: docker-up prisma-generate migrate seed ## Configuration complète du projet
	@echo "✅ Projet configuré avec succès!"

restart: docker-down docker-up ## Redémarrer les services
	@echo "✅ Services redémarrés!"
