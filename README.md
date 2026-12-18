# Vipin Kumar — Portfolio

A responsive, single-page portfolio for a Senior Android Engineer, with a dark visual system and an AI portfolio assistant.

## Live portfolio

The GitHub Pages site remains at:

https://vipin00147.github.io/portfolio/

## AI assistant setup

The chat interface includes portfolio-grounded fallback answers. To enable live generative responses, deploy the serverless endpoint separately and configure the public endpoint URL.

### 1. Deploy the API

1. Import this repository into Vercel.
2. Keep the project root directory set to the repository root.
3. Deploy the project. Vercel will expose `api/chat.js` at `/api/chat`.
4. In the Vercel project settings, add these environment variables:
   - `OPENAI_API_KEY`: your provider API key (keep this only in Vercel).
   - `OPENAI_MODEL`: a chat-completions model available to your API account.
   - `ALLOWED_ORIGIN`: `https://vipin00147.github.io`
5. Redeploy after setting the environment variables.

### 2. Connect the portfolio to the API

Edit `portfolio-config.js` and set:

```js
window.PORTFOLIO_AI_ENDPOINT = "https://YOUR-VERCEL-PROJECT.vercel.app/api/chat";
```

Commit that public endpoint URL to the portfolio branch. This file is browser-visible: **never put API keys or secrets in it**.

### 3. Verify

Open the portfolio, select the AI button, and ask a question such as "What did Vipin lead at Currently?". The live assistant should answer using the curated portfolio context in `api/chat.js`.

## Security notes

- Provider credentials are read only from server-side environment variables.
- The endpoint checks the browser Origin and limits question length.
- CORS is not authentication. Before promoting the endpoint, configure provider spending limits and deploy platform-level rate limiting / abuse protection appropriate for a public website.
- The assistant is instructed to stay within the portfolio facts and avoid inventing employment or performance claims.

## Deployment

The redesign is prepared on the branch `redesign/ai-enhanced-dark-portfolio`. The current `main` branch and GitHub Pages site have not been changed. Review and merge the pull request to publish the redesign.
