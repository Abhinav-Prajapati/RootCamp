# Automating Full-Stack Deployments on Cloudflare with GitHub Actions

Setting up a seamless deployment pipeline is crucial for modern web development. For a full-stack application like RootCamp—which features a backend API and a frontend web app housed in a monorepo—automating deployments ensures consistency and reduces manual errors. Since Cloudflare hosts both the frontend and backend, GitHub Actions serves as the perfect orchestrator.

Here is a behind-the-scenes look at how the CI/CD pipeline is configured to automatically handle development and production environments, manage CORS securely, and leverage Cloudflare's Wrangler CLI.

## The Goal

The automated workflow was built to achieve the following:
- Trigger automatically upon pushes to specific branches (`main` for production, `dev` for development).
- Execute only when relevant files in the `apps/api` or `apps/web` directories are modified.
- Build and deploy the backend API to Cloudflare Workers.
- Build and deploy the frontend (a Vite app) to Cloudflare Pages.
- Inject the correct environment variables and CORS configurations based on the deployment target.

## The GitHub Actions Workflow

A single workflow file (`.github/workflows/deploy.yml`) orchestrates the entire deployment process. 

### 1. Triggers and Setup

The workflow is configured to listen for pushes to the `main` and `dev` branches, but it is optimized to run *only* if changes occur in the `apps/api/` or `apps/web/` directories. This prevents the pipeline from burning CI minutes on simple documentation updates.

```yaml
on:
  push:
    branches:
      - main
      - dev
    paths:
      - 'apps/api/**'
      - 'apps/web/**'
```

The environment runs on `ubuntu-latest` and sets up Node.js v24. It begins by checking out the code and installing all necessary dependencies:

```yaml
    steps:
      - name: Checkout Code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 24

      - name: Install Dependencies
        run: npm install
```

### 2. Handling API Deployments and CORS

When deploying the API to Cloudflare Workers, managing Cross-Origin Resource Sharing (CORS) correctly is essential. The deployment commands are completely automated using Cloudflare's Wrangler CLI.

Here is how the API deployment step looks in the development track:

```yaml
      - name: Deploy API (Development)
        if: github.ref == 'refs/heads/dev'
        run: npm run deploy:dev
        working-directory: ./apps/api
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
```

Under the hood, `npm run deploy:dev` executes `wrangler deploy --env development`. This allows Wrangler to pick up environment-specific CORS settings directly from `wrangler.toml`:

```toml
[env.development]
name = "rootcamp-api-dev"
routes = [
  { pattern = "api.dev-rootcamp.abhii.in", custom_domain = true }
]
[env.development.vars]
BETTER_AUTH_URL = "https://api.dev-rootcamp.abhii.in"
BETTER_AUTH_TRUSTED_ORIGINS = "https://dev-rootcamp.abhii.in,https://*.rootcamp.pages.dev"
```

By decoupling the CORS configuration (like `BETTER_AUTH_TRUSTED_ORIGINS`) into the `wrangler.toml` environments, the API worker always knows exactly which origins to trust without hardcoding URLs into the TypeScript logic.

### 3. Automating Frontend Builds and Wrangler Deployments

For the frontend, Vite requires environment variables at build time. The workflow passes these variables explicitly before invoking `wrangler` to push the static assets.

```yaml
      - name: Build Web (Development)
        if: github.ref == 'refs/heads/dev'
        run: npm run build
        working-directory: ./apps/web
        env:
          VITE_API_URL: https://api.dev-rootcamp.abhii.in
          VITE_BETTER_AUTH_URL: https://api.dev-rootcamp.abhii.in
          VITE_APP_ENV: development
          VITE_SUPABASE_URL: https://ybnullnqfaeathomapln.supabase.co
          VITE_SUPABASE_PUBLISHABLE_KEY: sb_publishable_uscZAgd0uWoVFAxVJDuUWw_8ESXhxos
```

Once built, Cloudflare Pages deployment is automated using the `wrangler pages deploy` command. This completely removes the need for manual uploads or interacting with the Cloudflare dashboard:

```yaml
      - name: Deploy Web (Development)
        if: github.ref == 'refs/heads/dev'
        run: npx wrangler pages deploy dist --project-name rootcamp --branch dev
        working-directory: ./apps/web
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
```

For the production (`main` branch) track, the process is identical except it uses production environment variables and deploys to the live domains.

## Why This Architecture Works

1. **Zero-Touch Deployments**: After code is pushed, GitHub Actions takes over. There is no need to manually execute build commands or manage authentication tokens locally.
2. **Environment Separation**: Branching the logic within a single workflow file ensures that the dev environment securely connects to development endpoints, while production remains isolated and connects to live APIs.
3. **Automated CORS Security**: Leveraging `wrangler.toml` environments ensures that Cross-Origin requests are strictly controlled based on the deployment target, seamlessly managed by the CI/CD pipeline.
4. **Monorepo Harmony**: Utilizing the `working-directory` option in GitHub Actions allows scripts to run correctly in isolated application folders without complex workspace configuration.

By taking a little time to configure YAML and Wrangler definitions, the payoff is a resilient, automated, and worry-free release process.
