.DEFAULT_GOAL := help

NPM ?= npm
NPX ?= npx
NODE ?= node
PYTHON ?= python

.PHONY: help install dev build preview typecheck lint format format-check test test-watch test-e2e e2e-install validate check-all data-gen clean

help: ## Show available targets
	@$(NODE) -e "const fs=require('fs');const lines=fs.readFileSync('Makefile','utf8').split(/\r?\n/);console.log('Shmurat Almogim 3D Walkthrough — Make targets:\n');for(const l of lines){const m=l.match(/^([a-zA-Z0-9_-]+):.*?##\s*(.*)$$/);if(m)console.log('  '+m[1].padEnd(16)+' '+m[2]);}"

install: ## Install npm dependencies
	$(NPM) install

dev: ## Start Vite dev server with HMR (http://localhost:5173)
	$(NPM) run dev

build: ## Typecheck and build production bundle into dist/
	$(NPM) run build

preview: ## Preview production bundle locally (http://localhost:4173)
	$(NPM) run preview

typecheck: ## Run strict TypeScript typecheck
	$(NPM) run typecheck

lint: ## Run ESLint across src/ and e2e/
	$(NPM) run lint

format: ## Format codebase with Prettier
	$(NPM) run format

format-check: ## Verify formatting without modifying files
	$(NPM) run format:check

test: ## Run Vitest unit, solar, orientation, and 3D geometry tests
	$(NPM) run test

test-watch: ## Run Vitest in interactive watch mode
	$(NPM) run test:watch

e2e-install: ## Install Playwright Chromium browser binary
	$(NPX) playwright install chromium

test-e2e: ## Run Playwright headless Chromium WebGL E2E smoke test
	$(NPM) run test:e2e

validate: ## Run CI quality gates: typecheck + lint + test + build
	$(NPM) run validate

check-all: validate test-e2e ## Run full local verification including browser E2E

data-gen: ## Regenerate src/data/siteData.ts from local blueprints/site/ PDFs
	$(PYTHON) tools/build_site_data.py
	$(NPM) run test

clean: ## Remove build artifacts and test reports
	@$(NODE) -e "const fs=require('fs');for(const p of ['dist','playwright-report','test-results','tsconfig.tsbuildinfo'])fs.rmSync(p,{recursive:true,force:true});console.log('Cleaned build & test artifacts.');"
