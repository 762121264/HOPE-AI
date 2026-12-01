# HOPE AI

Mobile-first public preview and secure chat API foundation.

## Production URL
https://hope-ai-762121264.vercel.app

## Activate chat
In Vercel project Settings → Environment Variables, add:
- `OPENAI_API_KEY` — create a key in the OpenAI Platform and enter it directly in Vercel. Never commit it to GitHub or paste it into chat.
- Optional `OPENAI_MODEL` — defaults to `gpt-4.1-mini`.

Redeploy after saving the variable. The serverless endpoint checks messages with OpenAI Moderation before requesting an answer. It does not save chat history. This initial implementation still needs durable rate limiting, monitoring, security review, privacy notice, and full safety testing before broad public promotion.

## TinyFish
Not connected. A separate authorized credential and integration are required; do not expose credentials in browser code.

## Privacy
When chat is activated, messages are sent to OpenAI for moderation and response generation. Publish a complete privacy and retention notice before inviting public users.
