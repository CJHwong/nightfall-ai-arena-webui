# Nightfall AI Arena WebUI

A real-time spectator interface for watching LLM-powered agents play **Werewolf**. The app uses Next.js 16.

This is the web frontend for [nightfall-ai-arena](https://github.com/CJHwong/nightfall-ai-arena), the core game engine that handles game logic, role mechanics, AI agent orchestration, and LLM provider integration.

## Features

- **Real-Time Streaming** — Watch games unfold live via Server-Sent Events (SSE)
- **Multi-Provider AI Support** — Works with OpenAI (GPT-5, GPT-4o) and Ollama (local models)
- **Agent Decision Transparency** — See each agent's internal reasoning and decision timeline
- **8 AI Personas** — Analytical, Dramatic, Cautious, Confrontational, Friendly, Sarcastic, Observer, Alpha
- **Bilingual Interface** — Full English and Traditional Chinese (zh-TW) support
- **Role Presets** — Classic 6/8, Extended 8, and Chaos 10 configurations
- **Collapsible 3-Panel Layout** — Live speech, player roster, and agent minds panels

## Tech Stack

| Technology         | Purpose                                 |
|--------------------|-----------------------------------------|
| Next.js 16         | Full-stack React framework (App Router) |
| React 19           | UI with hooks and context               |
| TypeScript         | Type-safe development                   |
| Tailwind CSS 4     | Utility-first styling                   |
| [nightfall-ai-arena](https://github.com/CJHwong/nightfall-ai-arena) | Core game engine |

## Getting Started

### Prerequisites

- Node.js 20.9 or newer
- pnpm
- OpenAI API key and/or local Ollama instance

### Installation

```bash
git clone https://github.com/CJHwong/nightfall-ai-arena.git
git clone https://github.com/CJHwong/nightfall-ai-arena-webui.git
cd nightfall-ai-arena
pnpm install --frozen-lockfile
pnpm build
cd ..
cd nightfall-ai-arena-webui
pnpm install --frozen-lockfile
pnpm dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000) to access the interface.

### Configuration

1. Open **Settings** and enter your OpenAI API key if you use OpenAI.
2. If you use Ollama, set `OLLAMA_BASE_URL` in the server environment before starting Nightfall.
3. Select the models and personas in **Settings**.

Ollama defaults to `http://127.0.0.1:11434`. The browser stores the OpenAI key and sends it to Nightfall during gameplay.
Nightfall uses it to call OpenAI.

For shared use, serve Nightfall through an HTTPS reverse proxy and set `NIGHTFALL_ACCESS_PASSWORD` on the server.
Sign in as `nightfall` with that password. The default scripts bind Nightfall to the local machine.

## Project Structure

```
src/
├── app/
│   ├── api/game/       # SSE streaming endpoint
│   ├── layout.tsx      # Root layout with providers
│   └── page.tsx        # Main game interface
├── components/         # React UI components
├── contexts/           # React Context providers (Config, Game, Locale)
└── lib/                # Types, i18n, storage utilities
```

## Game Roles

| Role        | Faction | Ability                              |
|-------------|---------|--------------------------------------|
| Werewolf    | Evil    | Kill one villager each night         |
| Villager    | Good    | Vote during the day                  |
| Seer        | Good    | Inspect one player's role each night |
| Witch       | Good    | One heal potion, one poison potion   |
| Hunter      | Good    | Shoot one player upon death          |
| Cupid       | Good    | Link two players as lovers           |
| Thief       | Neutral | Swap role at game start              |
| Little Girl | Good    | Peek during werewolf turn (risky)    |

## License

MIT
