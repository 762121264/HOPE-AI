# HOPE AI

A Next.js application with server-side OpenAI chat and TinyFish web search.

## Development

1. Install Node.js 22 or newer.
2. Run `npm install` in this directory.
3. Copy `.env.example` to `.env.local`.
4. Add the OpenAI and TinyFish API keys to the local environment file.
5. Run `npm run dev`.

## Deployment

Deploy this directory as the Vercel project root. Configure `OPENAI_API_KEY`, `OPENAI_MODEL`, and `TINYFISH_API_KEY` as encrypted server environment variables.

## Current scope

This is the first deployable MVP: public AI chat and web search. It does not yet include registration, persistent conversation storage, or the administrator dashboard. Those features require a database and a completed authentication implementation before public account launch.
