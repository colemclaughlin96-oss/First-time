# Multi-Brain Dungeon Command Center

A browser-based MVP for a visual multi-agent system: one leader AI coordinates
five specialist brains, while a dungeon-style UI shows who is planning,
researching, building, reviewing, or resting.

The first version is intentionally dependency-light and runs as a static app.
It simulates the orchestration loop so the visual command center is ready to
inspect now, and the code is structured so real LLM/tool calls can replace the
simulated outputs later.

## What is included

- Leader/orchestrator brain that decomposes a mission into staged work.
- Five specialist brains:
  - Research Brain
  - Strategy Brain
  - Copy / Sales Brain
  - Automation Brain
  - QA / Critic Brain
- Dungeon-inspired visual map with live room/status movement.
- Handoff timeline and shared memory board.
- Structured JSON final output for the multi-agent system plan.
- Smoke test that verifies the app shell and core agent definitions exist.

## Run locally

```bash
npm run dev
```

Then open:

```text
http://localhost:4173
```

You can also open `index.html` directly in a browser.

## Test

```bash
npm test
```

## How to use

1. Enter a business objective in Mission Control.
2. Click **Dispatch Mission**.
3. Watch the leader route work to each specialist brain.
4. Inspect the live handoff timeline, shared memory, and final JSON plan.

## Next integration steps

The MVP currently uses deterministic client-side outputs. To turn it into a
production multi-agent system:

1. Replace each simulated agent output with a server-side model call.
2. Store mission state/events in Postgres or Supabase.
3. Stream events to the UI with WebSockets.
4. Connect GoHighLevel, calendar, SMS/email, and analytics APIs.
5. Add human approval gates for compliance-sensitive actions.

See [`docs/architecture.md`](docs/architecture.md) for the system design.
