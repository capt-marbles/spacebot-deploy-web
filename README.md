# Spacebot Deploy Web

Simple web form to deploy Spacebot instances.

## Setup

```bash
cd spacebot-deploy-web
npm install

# Set Hetzner token
export HETZNER_TOKEN=your_token

# Run
npm start
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| HETZNER_TOKEN | Yes | Hetzner API token |
| PORT | No | Server port (default: 3000) |

## What's Included

- `index.html` - Web form with instructions
- `server.js` - Backend that calls CLI

## User Flow

1. User visits website
2. Reads instructions to get API key + Telegram bot
3. Enters keys
4. Clicks Deploy
5. Gets URL + Telegram bot link
