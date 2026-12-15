# Deploy and environments

> How Tixora runs in production and how settings differ from local development (ADR-005, ADR-006).

## Two environments, two places for settings

| | Local development | Production |
| --- | --- | --- |
| Settings | `.env` (git-ignored, copied from `.env.example`) | Azure App Service settings; secrets in Key Vault `kv-tixora` |
| Database | PostgreSQL 18 in Docker, `localhost:5433` | Neon PostgreSQL 18, Frankfurt |
| Web | `http://localhost:3004` | `https://billett.bamtechs.com` |
| API | `http://localhost:4000` | `https://api.billett.bamtechs.com` |

Production values never go into `.env`, and local values never go into Azure. The code reads the same names in both.

### Production settings

| App | Setting | Value |
| --- | --- | --- |
| `tixora-api` | `DATABASE_URL` | `@Microsoft.KeyVault(VaultName=kv-tixora;SecretName=database-url)` (Neon pooled, `sslmode=verify-full`) |
| `tixora-api` | `WEBSITES_PORT` | `4000` |
| `tixora-web` | `API_URL` | `https://tixora-api.azurewebsites.net` until the custom domain is live |
| `tixora-web` | `WEBSITES_PORT` | `3004` |
| both | `APP_VERSION` | the deployed commit; set by the deploy workflow |

Key Vault also holds `database-direct-url` (Neon direct connection, for migrations). A new secret is added with
`az keyvault secret set --vault-name kv-tixora -n <name> --file <file>` and referenced from an app setting as above.

## Azure resources

Subscription "Azure subscription 1", resource group `rg-tixora`, region **Germany West Central** (Frankfurt, next
to Neon; the trial subscription could not use Norway East).

| Resource | Name | Notes |
| --- | --- | --- |
| App Service plan | `asp-tixora` | Linux B1, about 129 kr a month |
| Web app | `tixora-web` | container, HTTPS only, FTP off, Always On |
| Web app | `tixora-api` | same; its managed identity reads Key Vault secrets |
| Key Vault | `kv-tixora` | access by Azure roles (RBAC) |
| Deploy identity | `github-tixora-deploy` | OIDC from this repo's `production` environment only; Website Contributor on `rg-tixora` |

## How a deploy works

`.github/workflows/deploy.yml` runs after CI passes on `main`:

1. Build both images and push them to `ghcr.io/bamkadayat/tixora-api` and `tixora-web`, tagged with the commit SHA.
2. Log in to Azure with OIDC (GitHub environment `production`, variables `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`,
   `AZURE_SUBSCRIPTION_ID`; no secrets).
3. Deploy the API, then the web app. After each, wait until its health check reports this commit's version.
4. If an app is not healthy within 5 minutes, put back its previous image and fail the run.

Run it by hand from the Actions tab ("Deploy", "Run workflow") to redeploy the latest `main`.

## Roll back by hand

```bash
az webapp config container set -g rg-tixora -n tixora-api \
  --container-image-name ghcr.io/bamkadayat/tixora-api:<previous-sha>
```

The same for `tixora-web`. Every deployed SHA stays in ghcr.io.
