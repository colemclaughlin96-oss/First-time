# Multi-Brain Dungeon Architecture

## Goal

Create a multi-agent command center where a smart leader AI decomposes work,
delegates to specialist brains, watches progress, enforces quality gates, and
shows the system visually as agents moving through a dungeon.

## Current MVP

The current implementation is a static browser prototype:

- `index.html` defines the UI shell.
- `src/styles.css` renders the dungeon map, rooms, agent tokens, cards, memory
  board, and timeline.
- `src/app.js` contains the simulated orchestrator, agent definitions, staged
  handoffs, memory writes, and final JSON plan.

No API keys or external services are required for the MVP.

## Agent roster

### Archmind: Leader / Orchestrator

Owns:

- Mission parsing
- Task decomposition
- Routing
- Conflict resolution
- Shared state management
- Final synthesis

### Trend Scout: Research Brain

Owns:

- Audience research
- Competitor and content pattern discovery
- Lead-source assumptions
- Objection discovery
- Market/context notes

### War Strategist: Strategy Brain

Owns:

- Funnel stages
- Lead scoring
- Routing rules
- KPIs
- Operational priorities

### Bard Scribe: Copy / Sales Brain

Owns:

- Lead qualification questions
- SMS/email follow-up
- Objection handling
- CTAs
- Appointment request language

### Forge Engineer: Automation Brain

Owns:

- CRM fields
- GoHighLevel workflows
- Webhook/API handoffs
- Calendar integration
- Operational checklists

### Gate Critic: QA / Critic Brain

Owns:

- Completeness checks
- Compliance flags
- Handoff validation
- Risk detection
- Final approval recommendation

## Orchestration pattern

The intended production pattern is a supervisor/subagent architecture:

```text
User Mission
  -> Leader / Orchestrator
    -> Research Brain
    -> Strategy Brain
    -> Copy / Sales Brain
    -> Automation Brain
    -> QA / Critic Brain
  -> Leader final synthesis
```

The leader controls the run. Specialist agents never talk directly to the user
unless the leader grants that role. They write structured outputs into shared
state, and the leader decides what happens next.

## Visual state model

The dungeon is an observability layer, not the reasoning engine.

| Agent state | Visual room |
| --- | --- |
| Routing or synthesis | Command Tower |
| Research | Insight Library |
| Strategy | War Room |
| Copywriting | Scriptorium |
| Automation design | Automation Forge |
| QA review | Quality Gate |
| Idle or complete | Tavern |

Each state transition should emit an event:

```json
{
  "mission_id": "string",
  "agent_id": "research",
  "state": "active",
  "room": "library",
  "message": "Leader routes to Trend Scout: Market and context scan.",
  "timestamp": "ISO-8601"
}
```

## Production data contracts

### Mission

```json
{
  "mission_id": "string",
  "goal": "string",
  "status": "idle | running | paused | complete | failed",
  "created_at": "ISO-8601",
  "updated_at": "ISO-8601"
}
```

### Agent output

```json
{
  "mission_id": "string",
  "agent_id": "string",
  "task_id": "string",
  "status": "complete | needs_revision | blocked",
  "summary": "string",
  "data": {},
  "risks": ["string"],
  "next_action": "string"
}
```

### Leader decision

```json
{
  "mission_id": "string",
  "decision": "route | revise | approve | escalate",
  "target_agent_id": "string",
  "reason": "string",
  "inputs": ["agent_output_id"],
  "created_at": "ISO-8601"
}
```

## GoHighLevel sales automation extension

For the user-facing business objective, the real system should connect:

- Facebook Lead Ads or web forms
- GoHighLevel contact and opportunity records
- SMS/email workflows
- Calendar booking
- Human review queue
- Analytics dashboard

Recommended CRM fields:

- `lead_status`
- `qualification_score`
- `service_interest`
- `budget_range`
- `timeline`
- `decision_maker`
- `last_agent`
- `next_action`
- `human_review_reason`

Recommended guardrails:

- Respect opt-out language such as `STOP` or `unsubscribe`.
- Send SMS/email only within configured business hours.
- Escalate complaints, legal threats, billing issues, or unusual requests.
- Keep approved scripts versioned and reviewable.
- Log every model/tool action for auditability.

## Implementation path from MVP to production

1. Move orchestration from `src/app.js` into a backend service.
2. Persist missions, agent events, and outputs.
3. Add server-sent events or WebSockets for live visual updates.
4. Replace deterministic agent outputs with model calls using strict schemas.
5. Add real tool adapters for GoHighLevel, calendar, SMS/email, and analytics.
6. Keep the current UI as the visual command center.
