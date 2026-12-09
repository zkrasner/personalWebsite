.PHONY: dev build lint test test-single hardcover-token tf-init tf-plan tf-apply tf-destroy fn-build fn-build-sync fn-build-read sync-books

# --- Frontend ---

dev:
	npm run dev

build:
	npm run build

lint:
	npm run lint

test:
	npm test

test-single:
	npx vitest run $(FILE) -t "$(NAME)"

# --- Infrastructure ---

tf-init:
	cd infra/terraform && terraform init

tf-plan:
	cd infra/terraform && terraform plan

tf-apply:
	cd infra/terraform && terraform apply

tf-destroy:
	cd infra/terraform && terraform destroy

# Prompts without echo and pipes the token with no trailing newline, so it never
# lands in shell history, the screen, or TF state.
# Deliberate exception to "no cloud changes via CLI": secret data, not infrastructure.
hardcover-token:
	@stty -echo; trap 'stty echo' EXIT; printf 'Hardcover token: '; read -r token; printf '\n'; \
		if [ -z "$$token" ]; then echo "Empty token; aborting." >&2; exit 1; fi; \
		printf %s "$$token" | gcloud secrets versions add hardcover-api-token --data-file=- --project=$${TF_VAR_project_id:-zkrasnerwebsite}

# --- Cloud Functions ---

fn-build: fn-build-sync fn-build-read

fn-build-sync:
	cd infra/functions/sync && \
		rm -rf dist shared && \
		cp -r ../shared shared && \
		npm install && \
		npx tsc && \
		node -e "const p=require('./package.json'); delete p.scripts; delete p.devDependencies; p.main='index.js'; require('fs').writeFileSync('dist/package.json',JSON.stringify(p,null,2))" && \
		cd dist && npm install --omit=dev && \
		zip -r ../../../sync.zip .

fn-build-read:
	cd infra/functions/read && \
		rm -rf dist shared && \
		cp -r ../shared shared && \
		npm install && \
		npx tsc && \
		node -e "const p=require('./package.json'); delete p.scripts; delete p.devDependencies; p.main='index.js'; require('fs').writeFileSync('dist/package.json',JSON.stringify(p,null,2))" && \
		cd dist && npm install --omit=dev && \
		zip -r ../../../read.zip .

# Dry run by default; WRITE=1 writes to the prod bucket. Token comes from Secret Manager.
sync-books:
	( \
		cd infra/functions/sync && \
		cp -r ../shared shared && \
		HARDCOVER_TOKEN=$$(gcloud secrets versions access latest --secret=hardcover-api-token --project=$${TF_VAR_project_id:-zkrasnerwebsite}) \
		HARDCOVER_USER_ID=217667 WRITE=$${WRITE:-0} \
		BUCKET_NAME=$${BUCKET_NAME:-zkrasnerwebsite-books-data} npx tsx local.ts; \
		rc=$$?; rm -rf shared; exit $$rc \
	)
