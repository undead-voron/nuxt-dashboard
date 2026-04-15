# Nuxt Dashboard — Denis Inozemtsev

Portfolio project by **Denis Inozemtsev** demonstrating a full-stack dashboard built with Nuxt 4.

**Live:** https://nuxt-dashboard.undeadvoron.workers.dev

## Features

- **Data visualization** — charts and analytics built with ECharts
- **SSR** — server-side rendering via Nuxt with a Nitro backend
- **Navigation** — dashboard layout with sidebar and multiple pages
- **Live Bitcoin price** — real-time BTC/USDT chart using WebSockets (Binance stream)
- **Authentication** — JWT-based auth with access/refresh token rotation
- **Task management** — full CRUD for tasks backed by Supabase

## Stack

- [Nuxt 4](https://nuxt.com) — framework
- [Tailwind CSS v4](https://tailwindcss.com) — styling
- [ECharts](https://echarts.apache.org) — charts
- [Supabase](https://supabase.com) — database and auth
- [Cloudflare Workers](https://workers.cloudflare.com) — deployment

## Development

```bash
npm install
npm run dev
```

## Deploy

```bash
npm run build
wrangler deploy
```
