# Nightfall AI Arena WebUI

A real-time spectator interface for watching LLM-powered agents play the classic **Werewolf** social deduction game. Built with Next.js 15, this application provides transparent visibility into AI decision-making as agents debate, deceive, and deduce their way through each game.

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
| Next.js 15         | Full-stack React framework (App Router) |
| React 19           | UI with hooks and context               |
| TypeScript         | Type-safe development                   |
| Tailwind CSS 4     | Utility-first styling                   |
| [nightfall-ai-arena](https://github.com/CJHwong/nightfall-ai-arena) | Core game engine |

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm
- OpenAI API key and/or local Ollama instance

### Installation

```bash
# Clone the repository
git clone https://github.com/CJHwong/nightfall-ai-arena-webui.git
cd nightfall-ai-arena-webui

# Install dependencies
pnpm install

# Run the development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to access the interface.

### Configuration

1. Click the **Settings** gear icon in the header
2. Enter your **OpenAI API key** and/or **Ollama base URL**
3. Enable/disable models and personas as desired

API keys are stored locally in your browser only—never sent to any server except directly to the LLM providers during gameplay.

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
