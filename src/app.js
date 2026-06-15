const roomCoordinates = {
  command: { left: 50, top: 12 },
  library: { left: 21, top: 32 },
  war: { left: 79, top: 32 },
  scribe: { left: 21, top: 60 },
  forge: { left: 79, top: 60 },
  gate: { left: 50, top: 83 },
  tavern: { left: 83, top: 84 }
};

const agentDefinitions = [
  {
    id: "leader",
    short: "L",
    name: "Archmind",
    title: "Leader / Orchestrator",
    room: "command",
    color: "#ffd166",
    charter:
      "Breaks the user's goal into work packets, chooses the next brain, resolves conflicts, and synthesizes the final plan."
  },
  {
    id: "research",
    short: "R",
    name: "Trend Scout",
    title: "Research Brain",
    room: "library",
    color: "#7bdff2",
    charter:
      "Finds audience pain, market signals, competitor patterns, content hooks, and relevant source context."
  },
  {
    id: "strategy",
    short: "S",
    name: "War Strategist",
    title: "Strategy Brain",
    room: "war",
    color: "#b8a1ff",
    charter:
      "Turns research into offers, funnels, routing rules, business logic, KPIs, and launch priorities."
  },
  {
    id: "copy",
    short: "C",
    name: "Bard Scribe",
    title: "Copy / Sales Brain",
    room: "scribe",
    color: "#f78fb3",
    charter:
      "Writes lead qualification messages, follow-ups, objection handling, ad hooks, CTAs, and sales scripts."
  },
  {
    id: "automation",
    short: "A",
    name: "Forge Engineer",
    title: "Automation Brain",
    room: "forge",
    color: "#61d394",
    charter:
      "Designs CRM fields, GoHighLevel workflows, API handoffs, calendars, webhooks, and execution checklists."
  },
  {
    id: "qa",
    short: "Q",
    name: "Gate Critic",
    title: "QA / Critic Brain",
    room: "gate",
    color: "#ff9f68",
    charter:
      "Checks agent outputs for gaps, compliance risks, weak assumptions, handoff errors, and readiness."
  }
];

const sampleMission =
  "Build a GoHighLevel multi-agent sales system for exterior cleaning and Christmas light installation that qualifies Facebook leads, follows up by SMS/email, books appointments, and shows each AI brain working inside a visual dungeon.";

const dom = {
  missionInput: document.querySelector("#missionInput"),
  dispatchButton: document.querySelector("#dispatchButton"),
  sampleButton: document.querySelector("#sampleButton"),
  pauseButton: document.querySelector("#pauseButton"),
  resetButton: document.querySelector("#resetButton"),
  agentLayer: document.querySelector("#agentLayer"),
  agentCards: document.querySelector("#agentCards"),
  timeline: document.querySelector("#timeline"),
  memoryBoard: document.querySelector("#memoryBoard"),
  jsonOutput: document.querySelector("#jsonOutput"),
  leaderStatus: document.querySelector("#leaderStatus"),
  leaderSubstatus: document.querySelector("#leaderSubstatus"),
  systemState: document.querySelector("#systemState"),
  activeAgents: document.querySelector("#activeAgents"),
  completedTasks: document.querySelector("#completedTasks"),
  qualityScore: document.querySelector("#qualityScore"),
  clock: document.querySelector("#clock")
};

const state = {
  mission: "",
  phase: "idle",
  running: false,
  paused: false,
  startedAt: null,
  timerId: null,
  currentTaskIndex: -1,
  tasks: [],
  taskProgress: 0,
  events: [],
  outputs: {},
  finalPlan: null,
  agents: agentDefinitions.map((agent) => ({
    ...agent,
    status: "idle",
    activeRoom: "tavern",
    progress: 0,
    currentWork: "Waiting in the tavern."
  }))
};

function buildMissionPlan(goal) {
  return [
    {
      id: "brief",
      agentId: "leader",
      room: "command",
      label: "Mission brief",
      duration: 2,
      action: "Define the success criteria and decide which specialist brains are needed."
    },
    {
      id: "research",
      agentId: "research",
      room: "library",
      label: "Market and context scan",
      duration: 4,
      action: "Map customer intent, lead sources, objections, hook angles, and required data."
    },
    {
      id: "strategy",
      agentId: "strategy",
      room: "war",
      label: "Workflow strategy",
      duration: 4,
      action: "Convert research into funnel stages, routing rules, scoring logic, and KPIs."
    },
    {
      id: "copy",
      agentId: "copy",
      room: "scribe",
      label: "Sales messaging",
      duration: 4,
      action: "Draft qualification prompts, follow-up sequences, objection handling, and CTAs."
    },
    {
      id: "automation",
      agentId: "automation",
      room: "forge",
      label: "System build plan",
      duration: 4,
      action: "Specify CRM objects, GoHighLevel workflows, calendar handoffs, and tool APIs."
    },
    {
      id: "qa",
      agentId: "qa",
      room: "gate",
      label: "Quality gate",
      duration: 3,
      action: "Review outputs for compliance, missing fields, weak logic, and human escalation needs."
    },
    {
      id: "synthesis",
      agentId: "leader",
      room: "command",
      label: "Leader synthesis",
      duration: 3,
      action: "Merge all approved work into a deployable multi-brain system plan."
    }
  ].map((task) => ({
    ...task,
    goal
  }));
}

function getAgent(id) {
  return state.agents.find((agent) => agent.id === id);
}

function getAgentDefinition(id) {
  return agentDefinitions.find((agent) => agent.id === id);
}

function formatClock(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function addEvent(agentId, message, kind = "handoff") {
  const agent = getAgentDefinition(agentId) || getAgentDefinition("leader");
  state.events.unshift({
    id: crypto.randomUUID(),
    agentId,
    agentName: agent.name,
    message,
    kind,
    timestamp: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    })
  });
}

function setAllIdle() {
  state.agents = state.agents.map((agent) => ({
    ...agent,
    status: agent.progress >= 100 ? "done" : "idle",
    activeRoom: agent.progress >= 100 ? "tavern" : agent.activeRoom,
    currentWork: agent.progress >= 100 ? "Task complete. Resting in tavern." : agent.currentWork
  }));
}

function activateTask(task) {
  setAllIdle();
  const agent = getAgent(task.agentId);
  agent.status = task.agentId === "qa" ? "reviewing" : "active";
  agent.activeRoom = task.room;
  agent.currentWork = task.action;
  agent.progress = 5;
  state.taskProgress = 0;
  const verb = task.agentId === "leader" ? "Leader starts" : "Leader routes to";
  addEvent(task.agentId, `${verb} ${agent.name}: ${task.label}.`, "start");
  updateLeader(task);
}

function updateLeader(task) {
  const agent = getAgentDefinition(task.agentId);
  dom.leaderStatus.textContent =
    task.agentId === "leader" ? task.label : `Delegating to ${agent.name}`;
  dom.leaderSubstatus.textContent = task.action;
}

function generateOutput(task) {
  const goal = state.mission;
  const existing = state.outputs;

  const outputs = {
    brief: {
      success_criteria: [
        "A visible leader controls routing and synthesis.",
        "Five specialist brains produce distinct work products.",
        "Every handoff is traceable in shared state and event logs.",
        "The final plan includes CRM, messaging, automation, and QA guardrails."
      ],
      mission_summary: goal,
      recommended_pattern: "Supervisor with subagents, shared memory, and QA gate"
    },
    research: {
      audience: "Home service operators using paid social leads and GoHighLevel.",
      signals_to_collect: [
        "lead source",
        "service interest",
        "property type",
        "urgency",
        "budget comfort",
        "decision maker",
        "preferred appointment windows"
      ],
      likely_objections: ["price", "timing", "trust", "need to talk to spouse", "already has a vendor"],
      content_angles: ["before and after proof", "seasonal urgency", "missed revenue", "local trust"]
    },
    strategy: {
      funnel_stages: [
        "new_lead",
        "qualifying",
        "qualified",
        "nurturing",
        "appointment_requested",
        "appointment_confirmed",
        "inactive",
        "human_review"
      ],
      routing_rules: [
        "New lead goes to Lead Qualifier.",
        "Qualified lead goes to Follow-up Specialist.",
        "Appointment intent goes to Appointment Setter.",
        "Complaint, opt-out, or unusual pricing request goes to human review.",
        "QA reviews prompt and workflow changes before activation."
      ],
      scoring: {
        service_fit: 30,
        urgency: 25,
        budget_fit: 20,
        decision_authority: 15,
        engagement_quality: 10
      }
    },
    copy: {
      lead_qualifier_opening:
        "Hey {{first_name}}, thanks for reaching out about {{service_interest}}. Quick question so we can point you in the right direction: what property type and timeline are you working with?",
      follow_up_sequence: [
        "Day 0: confirm service need and timeline.",
        "Day 1: send benefit proof and ask for preferred quote window.",
        "Day 3: handle common objection based on prior answer.",
        "Day 7: final helpful check-in with opt-out reminder."
      ],
      objection_scripts: {
        price:
          "Totally understand. Most customers compare total value, timing, and quality instead of only the lowest quote. Want us to give you a clear range before booking?",
        timing:
          "No problem. Should we pencil in a future reminder, or would a quick quote now help you plan?",
        trust:
          "That makes sense. We can send recent local examples and reviews before you choose a time."
      },
      opt_out_language: "Reply STOP to opt out."
    },
    automation: {
      crm_fields: [
        "lead_status",
        "qualification_score",
        "service_interest",
        "budget_range",
        "timeline",
        "decision_maker",
        "last_agent",
        "next_action",
        "human_review_reason"
      ],
      workflows: [
        "Facebook Lead Form webhook creates/updates contact.",
        "Lead Qualifier writes structured qualification JSON.",
        "Follow-up Specialist sends approved SMS/email templates.",
        "Appointment Setter checks availability and books calendar slot.",
        "QA/Critic flags risky interactions and stale leads."
      ],
      integrations: ["GoHighLevel CRM API", "calendar API", "SMS/email provider", "analytics dashboard"],
      visual_events:
        "Every workflow state change emits an event that moves the matching brain in the dungeon UI."
    },
    qa: {
      quality_score: 92,
      approved: true,
      checks: [
        "Agent responsibilities are separated.",
        "Opt-out and human escalation rules are present.",
        "CRM fields match the handoff data.",
        "The leader owns routing and final synthesis.",
        "The visual layer reflects state, not hidden reasoning."
      ],
      risks: [
        "Real model calls need rate limiting and audit logs.",
        "SMS/email production use needs TCPA/compliance review.",
        "Calendar booking needs availability validation before confirmation."
      ]
    }
  };

  if (task.id === "synthesis") {
    return buildFinalPlan(goal, existing);
  }

  return outputs[task.id];
}

function buildFinalPlan(goal, outputs) {
  return {
    status: "ready_for_real_agent_integration",
    mission: goal,
    architecture: {
      pattern: "Leader/supervisor orchestrator with specialist subagents",
      visual_metaphor: "Dungeon command center",
      leader_agent: {
        name: "Archmind",
        owns: ["task decomposition", "routing", "state management", "conflict resolution", "final synthesis"]
      },
      specialist_agents: agentDefinitions
        .filter((agent) => agent.id !== "leader")
        .map((agent) => ({
          id: agent.id,
          name: agent.name,
          title: agent.title,
          charter: agent.charter
        }))
    },
    outputs,
    next_build_steps: [
      "Replace simulated outputs with real model calls behind each agent contract.",
      "Persist mission state and events in a database.",
      "Stream state changes over WebSockets for multi-user observation.",
      "Connect GoHighLevel, calendar, and messaging APIs.",
      "Add human approval gates for compliance-sensitive actions."
    ]
  };
}

function completeTask(task) {
  const output = generateOutput(task);
  state.outputs[task.id] = output;

  const agent = getAgent(task.agentId);
  agent.progress = 100;
  agent.status = "done";
  agent.activeRoom = task.id === "synthesis" ? "command" : "tavern";
  agent.currentWork = `${task.label} complete.`;

  if (task.id === "qa" && output.quality_score) {
    dom.qualityScore.textContent = output.quality_score;
  }

  if (task.id === "synthesis") {
    state.finalPlan = output;
    state.phase = "complete";
    state.running = false;
    clearInterval(state.timerId);
    dom.pauseButton.disabled = true;
    dom.dispatchButton.disabled = false;
    dom.leaderStatus.textContent = "Mission synthesized";
    dom.leaderSubstatus.textContent = "The visual MVP is ready to inspect and extend.";
    addEvent("leader", "Leader published the final multi-brain system plan.", "complete");
  } else {
    addEvent(task.agentId, `${agent.name} completed ${task.label} and wrote to shared memory.`, "complete");
  }
}

function advanceMission() {
  if (!state.running || state.paused) {
    return;
  }

  if (state.currentTaskIndex === -1) {
    state.currentTaskIndex = 0;
    activateTask(state.tasks[0]);
  }

  const task = state.tasks[state.currentTaskIndex];
  const agent = getAgent(task.agentId);
  state.taskProgress += 1;
  agent.progress = Math.min(100, Math.round((state.taskProgress / task.duration) * 100));

  if (state.taskProgress >= task.duration) {
    completeTask(task);
    if (state.phase !== "complete") {
      state.currentTaskIndex += 1;
      activateTask(state.tasks[state.currentTaskIndex]);
    }
  }

  render();
}

function startMission() {
  const mission = dom.missionInput.value.trim();
  if (!mission) {
    dom.missionInput.focus();
    return;
  }

  resetState(false);
  state.mission = mission;
  state.phase = "running";
  state.running = true;
  state.paused = false;
  state.startedAt = Date.now();
  state.tasks = buildMissionPlan(mission);
  addEvent("leader", "Leader accepted the mission and opened the command tower.", "start");
  dom.dispatchButton.disabled = true;
  dom.pauseButton.disabled = false;
  dom.pauseButton.textContent = "Pause";
  state.timerId = setInterval(advanceMission, 850);
  advanceMission();
  render();
}

function pauseMission() {
  if (!state.running) {
    return;
  }

  state.paused = !state.paused;
  dom.pauseButton.textContent = state.paused ? "Resume" : "Pause";
  state.phase = state.paused ? "paused" : "running";
  addEvent("leader", state.paused ? "Leader paused the mission." : "Leader resumed the mission.", "control");
  render();
}

function resetState(shouldRender = true) {
  clearInterval(state.timerId);
  state.mission = "";
  state.phase = "idle";
  state.running = false;
  state.paused = false;
  state.startedAt = null;
  state.timerId = null;
  state.currentTaskIndex = -1;
  state.tasks = [];
  state.taskProgress = 0;
  state.events = [];
  state.outputs = {};
  state.finalPlan = null;
  state.agents = agentDefinitions.map((agent) => ({
    ...agent,
    status: "idle",
    activeRoom: "tavern",
    progress: 0,
    currentWork: "Waiting in the tavern."
  }));
  dom.dispatchButton.disabled = false;
  dom.pauseButton.disabled = true;
  dom.pauseButton.textContent = "Pause";
  dom.qualityScore.textContent = "--";
  dom.leaderStatus.textContent = "Waiting for mission";
  dom.leaderSubstatus.textContent = "Dispatch a goal to wake the dungeon.";

  if (shouldRender) {
    render();
  }
}

function renderAgentsOnMap() {
  dom.agentLayer.innerHTML = state.agents
    .map((agent, index) => {
      const room = roomCoordinates[agent.activeRoom] || roomCoordinates.tavern;
      const offsetX = (index % 3) * 3.2 - 4.8;
      const offsetY = Math.floor(index / 3) * 4.1;
      return `
        <div class="agent-token ${agent.status}" style="--agent-color: ${agent.color}; left: calc(${room.left}% + ${offsetX}px - 1.6rem); top: calc(${room.top}% + ${offsetY}px - 1.6rem);" title="${agent.title}: ${agent.currentWork}">
          ${agent.short}
          <small>${agent.name}</small>
        </div>
      `;
    })
    .join("");
}

function renderAgentCards() {
  dom.agentCards.innerHTML = state.agents
    .map(
      (agent) => `
        <article class="agent-card" style="--agent-color: ${agent.color}">
          <header>
            <div>
              <h3>${agent.name}</h3>
              <p>${agent.title}</p>
            </div>
            <span class="status-pill ${agent.status}">${agent.status}</span>
          </header>
          <p>${agent.currentWork}</p>
          <div class="progress-track" aria-label="${agent.name} progress">
            <div class="progress-fill" style="width: ${agent.progress}%"></div>
          </div>
        </article>
      `
    )
    .join("");
}

function renderTimeline() {
  if (!state.events.length) {
    dom.timeline.innerHTML = "<li><span>No handoffs yet.</span></li>";
    return;
  }

  dom.timeline.innerHTML = state.events
    .slice(0, 12)
    .map(
      (event) => `
        <li>
          <strong>${event.timestamp} - ${event.agentName}</strong>
          <span>${event.message}</span>
        </li>
      `
    )
    .join("");
}

function renderMemory() {
  const entries = Object.entries(state.outputs);
  if (!entries.length) {
    dom.memoryBoard.innerHTML = "<p>No mission dispatched yet.</p>";
    return;
  }

  dom.memoryBoard.innerHTML = entries
    .map(([key, value]) => {
      const task = state.tasks.find((item) => item.id === key);
      const label = task ? task.label : key;
      const text = summarizeMemoryValue(value);
      return `
        <article class="memory-card">
          <h3>${label}</h3>
          <p>${text}</p>
        </article>
      `;
    })
    .join("");
}

function summarizeMemoryValue(value) {
  if (value.quality_score) {
    return `Quality score ${value.quality_score}. ${value.checks.slice(0, 2).join(" ")}`;
  }

  if (value.status) {
    return `${value.status}. ${value.next_build_steps?.[0] || ""}`;
  }

  const firstKey = Object.keys(value)[0];
  const firstValue = value[firstKey];
  if (Array.isArray(firstValue)) {
    return `${firstKey.replaceAll("_", " ")}: ${firstValue.slice(0, 3).join("; ")}.`;
  }

  if (typeof firstValue === "object") {
    return `${firstKey.replaceAll("_", " ")} captured with structured fields.`;
  }

  return String(firstValue);
}

function renderMetrics() {
  const activeCount = state.agents.filter((agent) => agent.status === "active" || agent.status === "reviewing").length;
  const completedCount = Object.keys(state.outputs).length;
  dom.activeAgents.textContent = String(activeCount);
  dom.completedTasks.textContent = String(completedCount);
  dom.systemState.textContent = state.phase[0].toUpperCase() + state.phase.slice(1);
  dom.clock.textContent = state.startedAt ? formatClock(Date.now() - state.startedAt) : "00:00";
}

function renderOutput() {
  const payload =
    state.finalPlan ||
    (Object.keys(state.outputs).length
      ? {
          status: state.phase,
          mission: state.mission,
          completed_outputs: state.outputs
        }
      : {
          status: "idle",
          message: "Dispatch a mission to generate a multi-agent plan."
        });

  dom.jsonOutput.textContent = JSON.stringify(payload, null, 2);
}

function render() {
  renderAgentsOnMap();
  renderAgentCards();
  renderTimeline();
  renderMemory();
  renderMetrics();
  renderOutput();
}

dom.dispatchButton.addEventListener("click", startMission);
dom.pauseButton.addEventListener("click", pauseMission);
dom.resetButton.addEventListener("click", () => resetState());
dom.sampleButton.addEventListener("click", () => {
  dom.missionInput.value = sampleMission;
  dom.missionInput.focus();
});

setInterval(() => {
  if (state.running || state.phase === "complete") {
    renderMetrics();
  }
}, 1000);

render();
