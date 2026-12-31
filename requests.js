// lib/utils.ts
function localDayKey(timestamp) {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// lib/agents.ts
var DEFAULT_ROSTER = [
  {
    id: "muse",
    name: "Muse",
    role: "Project manager & comms lead",
    color: "#2F6F4E",
    status: "working",
    currentTask: "Coordinating today's decision queue",
    decisionTypes: ["Priorities", "Scope", "Scheduling"],
    reportIntervalMinutes: 30,
    minutesAgo: 0.7
  },
  {
    id: "antigravity",
    name: "Antigravity",
    role: "Technical controller",
    color: "#7A5C2E",
    status: "working",
    currentTask: "Supervising the current build milestone",
    decisionTypes: ["Architecture", "Releases"],
    reportIntervalMinutes: 60,
    minutesAgo: 2.1
  },
  {
    id: "codex-astra",
    name: "Codex Astra",
    role: "Architecture & backend",
    color: "#33526B",
    status: "waiting",
    currentTask: "Waiting on the data-model choice",
    decisionTypes: ["Architecture", "APIs", "Data"],
    reportIntervalMinutes: 45,
    minutesAgo: 8.4
  },
  {
    id: "codex-sol",
    name: "Codex Sol",
    role: "Independent review & acceptance",
    color: "#6B3A4A",
    status: "blocked",
    currentTask: "Review blocked on missing test evidence",
    decisionTypes: ["Quality", "Acceptance"],
    reportIntervalMinutes: 45,
    minutesAgo: 4.6
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    role: "Research & drafting",
    color: "#3E7C59",
    status: "working",
    currentTask: "Drafting the weekly learning plan",
    decisionTypes: ["Content", "Research"],
    reportIntervalMinutes: 60,
    minutesAgo: 1.5
  },
  {
    id: "gemini",
    name: "Gemini",
    role: "Analysis & second opinions",
    color: "#4A5FA5",
    status: "done",
    currentTask: "Finished comparing the two proposals",
    decisionTypes: ["Analysis", "Options"],
    reportIntervalMinutes: 60,
    minutesAgo: 5.2
  },
  {
    id: "cursor",
    name: "Cursor",
    role: "Pair programming in the editor",
    color: "#555555",
    status: "working",
    currentTask: "Refactoring the settings screen",
    decisionTypes: ["Code changes"],
    reportIntervalMinutes: 30,
    minutesAgo: 0.5
  },
  {
    id: "github-copilot",
    name: "GitHub Copilot",
    role: "Inline code assistance",
    color: "#24292F",
    status: "working",
    currentTask: "Completing tests for the queue logic",
    decisionTypes: ["Code changes", "Tests"],
    reportIntervalMinutes: 30,
    minutesAgo: 1.2
  },
  {
    id: "devin",
    name: "Devin",
    role: "Autonomous software engineer",
    color: "#8A6D3B",
    status: "waiting",
    currentTask: "Asking whether to open the pull request",
    decisionTypes: ["Pull requests", "Scope"],
    reportIntervalMinutes: 120,
    minutesAgo: 12.8
  },
  {
    id: "windsurf",
    name: "Windsurf",
    role: "Agentic IDE assistant",
    color: "#2E6E6A",
    status: "done",
    currentTask: "Shipped the responsive layout pass",
    decisionTypes: ["Code changes", "UI"],
    reportIntervalMinutes: 45,
    minutesAgo: 3.1
  }
];
function getAgentMonogram(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "?";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
function createDefaultAgents(now) {
  return DEFAULT_ROSTER.map((seed) => ({
    id: seed.id,
    name: seed.name,
    role: seed.role,
    monogram: getAgentMonogram(seed.name),
    color: seed.color,
    status: seed.status,
    currentTask: seed.currentTask,
    decisionTypes: [...seed.decisionTypes],
    reportIntervalMinutes: seed.reportIntervalMinutes,
    lastActivityAt: now - seed.minutesAgo * 60 * 1e3
  }));
}

// lib/demo-data.ts
var MINUTE = 60 * 1e3;
function decisionAgentSnapshot(agent) {
  return {
    agentId: agent.id,
    agentName: agent.name,
    agentRole: agent.role,
    agentColor: agent.color,
    agentMonogram: agent.monogram
  };
}
function auditAgentSnapshot(agent) {
  return {
    agentId: agent.id,
    agentName: agent.name,
    agentRole: agent.role,
    agentMonogram: agent.monogram,
    agentColor: agent.color
  };
}
function findSeedAgent(seedAgents, id) {
  const agent = seedAgents.find((item) => item.id === id);
  if (!agent) {
    throw new Error(`Missing default agent seed: ${id}`);
  }
  return agent;
}
function createInitialState(now, agents = createDefaultAgents(now)) {
  const seedAgents = createDefaultAgents(now);
  const seedAgent = (id) => findSeedAgent(seedAgents, id);
  const decisions = [
    {
      id: "dec-audit-data-model",
      code: "REQ-1048",
      ...decisionAgentSnapshot(seedAgent("codex-astra")),
      urgency: "critical",
      title: "Choose the audit record data model",
      question: "Should the next release store audit records in normalized event tables or a single immutable JSON document?",
      happened: "Codex Astra finished comparing both schemas for the decision trail. Export filtering is blocked until the desk picks a shape, and the migration window closes before tomorrow's build cut.",
      source: "Architecture note \xB7 Data model ADR-14",
      waitingSince: now - 8.4 * MINUTE,
      slaMinutes: 5,
      options: [
        {
          id: "audit-normalized",
          label: "Normalized audit event tables",
          impact: "Supports fast filtering, reporting, and future integrations.",
          risk: "Adds a migration and join paths to every audit query.",
          riskLevel: "medium"
        },
        {
          id: "audit-json-document",
          label: "Single immutable JSON document",
          impact: "Ships with the smallest change surface and keeps each record self-contained.",
          risk: "Makes cross-record filtering slower as the trail grows.",
          riskLevel: "medium"
        },
        {
          id: "audit-hybrid",
          label: "Hybrid: indexed summary + JSON payload",
          impact: "Keeps exports fast while preserving the full immutable record.",
          risk: "More code to maintain and test before the build cut.",
          riskLevel: "high"
        }
      ],
      recommendationOptionId: "audit-normalized",
      recommendationReason: "The audit trail is a long-lived record that will need filtering and reporting. Paying the schema cost now avoids a second migration after exports grow."
    },
    {
      id: "dec-export-pull-request",
      code: "REQ-1047",
      ...decisionAgentSnapshot(seedAgent("devin")),
      urgency: "high",
      title: "Approve opening the pull request for export fixes",
      question: "Should Devin open the pull request now as a draft or wait for the remaining edge-case tests?",
      happened: "The export fixes are complete and the branch is clean. Two edge-case tests are still pending, but opening the pull request now lets reviewers start while CI finishes.",
      source: "Branch fix/audit-export \xB7 14 files changed",
      waitingSince: now - 12.8 * MINUTE,
      slaMinutes: 15,
      options: [
        {
          id: "pr-draft",
          label: "Open the pull request as a draft",
          impact: "Starts review early without implying the branch is ready to merge.",
          risk: "Reviewers may spend time on code that still changes.",
          riskLevel: "low"
        },
        {
          id: "pr-ready",
          label: "Open it as ready for review",
          impact: "Signals the change is complete and keeps momentum toward today's cut.",
          risk: "CI may surface a failure after review has started.",
          riskLevel: "medium"
        },
        {
          id: "pr-hold",
          label: "Hold until every test passes",
          impact: "Guarantees reviewers see the final branch state.",
          risk: "Delays review and puts the release window at risk.",
          riskLevel: "medium"
        }
      ],
      recommendationOptionId: "pr-draft",
      recommendationReason: "A draft pull request starts the review clock without overstating readiness. It keeps the release window open while the last two tests finish."
    },
    {
      id: "dec-settings-test-waiver",
      code: "REQ-1046",
      ...decisionAgentSnapshot(seedAgent("codex-sol")),
      urgency: "high",
      title: "Waive test evidence for the settings release",
      question: "Can the settings release proceed without the missing keyboard-navigation test evidence?",
      happened: "Codex Sol completed the independent review but cannot sign off because the keyboard-navigation walkthrough and regression recording are missing from the release packet. The team is asking for a conditional waiver.",
      source: "Acceptance review \xB7 Release 24.12",
      waitingSince: now - 4.6 * MINUTE,
      slaMinutes: 10,
      options: [
        {
          id: "waiver-require",
          label: "Require the missing evidence before release",
          impact: "Keeps the acceptance bar consistent across releases.",
          risk: "Moves the release later by at least one day.",
          riskLevel: "medium"
        },
        {
          id: "waiver-conditional",
          label: "Accept with a one-day follow-up condition",
          impact: "Lets the release proceed while making the missing evidence explicit.",
          risk: "The follow-up can slip once release pressure eases.",
          riskLevel: "high"
        },
        {
          id: "waiver-full",
          label: "Waive the evidence for this release",
          impact: "Clears the path immediately.",
          risk: "Leaves accessibility regressions unverified and sets a weak precedent.",
          riskLevel: "high"
        }
      ],
      recommendationOptionId: "waiver-require",
      recommendationReason: "Keyboard navigation is part of the release contract, not a nice-to-have. One day of focused evidence protects the settings workflow and keeps future acceptance decisions credible."
    },
    {
      id: "dec-learning-plan-theme",
      code: "REQ-1045",
      ...decisionAgentSnapshot(seedAgent("chatgpt")),
      urgency: "medium",
      title: "Approve the weekly learning plan",
      question: "Should the weekly learning plan focus on evaluation design or production reliability?",
      happened: "ChatGPT drafted two versions of the weekly learning plan after reviewing team retro notes. The team can only commit to one primary theme this cycle.",
      source: "Learning plan draft \xB7 Week 51",
      waitingSince: now - 6.2 * MINUTE,
      slaMinutes: 20,
      options: [
        {
          id: "learning-evaluation",
          label: "Evaluation design",
          impact: "Strengthens how the team measures agent quality and acceptance.",
          risk: "Less immediate coverage for release reliability risks.",
          riskLevel: "low"
        },
        {
          id: "learning-reliability",
          label: "Production reliability",
          impact: "Directly supports the current release and incident follow-through.",
          risk: "Evaluation practices improve more slowly this cycle.",
          riskLevel: "low"
        },
        {
          id: "learning-split",
          label: "Split the week between both",
          impact: "Touches both priorities without dropping either.",
          risk: "Two shallow tracks may leave the team with little depth.",
          riskLevel: "medium"
        }
      ],
      recommendationOptionId: "learning-evaluation",
      recommendationReason: "The team already has release checks in place. A focused week on evaluation design improves the acceptance feedback loop for every future release."
    },
    {
      id: "dec-settings-scope",
      code: "REQ-1044",
      ...decisionAgentSnapshot(seedAgent("muse")),
      urgency: "medium",
      title: "Lock the scope for the agent settings release",
      question: "Should this release include custom agent profiles, or focus on roster editing and persistence?",
      happened: "Muse mapped the remaining work for the settings milestone. Custom agent profiles are roughly a day of extra effort, and the current window closes before the weekly review.",
      source: "Release planning note \xB7 Milestone 24.12",
      waitingSince: now - 3.2 * MINUTE,
      slaMinutes: 20,
      options: [
        {
          id: "scope-profiles",
          label: "Include custom agent profiles",
          impact: "Delivers the complete configuration experience in one release.",
          risk: "Pushes QA and documentation into the next planning window.",
          riskLevel: "medium"
        },
        {
          id: "scope-roster",
          label: "Ship roster editing and persistence first",
          impact: "Keeps the core workflow stable and leaves room for focused QA.",
          risk: "Custom profiles wait for the following release.",
          riskLevel: "low"
        },
        {
          id: "scope-cut",
          label: "Cut the entire settings work",
          impact: "Protects the current release scope and schedule.",
          risk: "The roster remains hard-coded for another cycle.",
          riskLevel: "high"
        }
      ],
      recommendationOptionId: "scope-roster",
      recommendationReason: "Roster editing and durable local storage are the core user value. Deferring custom profiles keeps QA focused and still ships a complete workflow this cycle."
    }
  ];
  const audit = createSeedAudit(now, seedAgents);
  return {
    version: 1,
    savedDay: localDayKey(now),
    tick: 0,
    agents,
    decisions,
    audit
  };
}
function createSeedAudit(now, seedAgents) {
  const dayStart = new Date(now);
  dayStart.setHours(0, 0, 0, 0);
  const elapsed = Math.max(now - dayStart.getTime(), 1e3);
  const seedAgent = (id) => findSeedAgent(seedAgents, id);
  const seeds = [
    {
      dayFraction: 0.84,
      decisionId: "seed-daily-review",
      code: "REQ-1041",
      ...auditAgentSnapshot(seedAgent("muse")),
      urgency: "high",
      title: "Confirm the daily decision review cadence",
      question: "Should the desk run a 9:30 review every weekday or only on build days?",
      action: "approved",
      chosenOptionId: "review-weekdays",
      chosenOptionLabel: "Review every weekday at 9:30",
      note: "Keep the review short and cancel it when the queue is clear.",
      waitingSeconds: 190,
      slaMinutes: 10,
      wasOverdue: false
    },
    {
      dayFraction: 0.69,
      decisionId: "seed-milestone-checklist",
      code: "REQ-1039",
      ...auditAgentSnapshot(seedAgent("antigravity")),
      urgency: "high",
      title: "Approve the build milestone checklist",
      question: "Can the release move to the verification milestone with two open follow-ups?",
      action: "approved",
      chosenOptionId: "milestone-with-followups",
      chosenOptionLabel: "Advance with tracked follow-ups",
      note: "Keep both follow-ups visible in the release note.",
      waitingSeconds: 245,
      slaMinutes: 15,
      wasOverdue: false
    },
    {
      dayFraction: 0.51,
      decisionId: "seed-onboarding-comparison",
      code: "REQ-1036",
      ...auditAgentSnapshot(seedAgent("gemini")),
      urgency: "medium",
      title: "Compare the two onboarding proposals",
      question: "Which onboarding proposal should move forward: guided setup or a checklist?",
      action: "changes_requested",
      chosenOptionId: "proposal-guided",
      chosenOptionLabel: "Guided setup with a shorter path",
      note: "Add the estimated completion time before resubmitting.",
      waitingSeconds: 320,
      slaMinutes: 20,
      wasOverdue: false
    },
    {
      dayFraction: 0.33,
      decisionId: "seed-layout-pass",
      code: "REQ-1032",
      ...auditAgentSnapshot(seedAgent("windsurf")),
      urgency: "high",
      title: "Ship the responsive layout pass",
      question: "Is the responsive layout ready to ship with the compact mobile header?",
      action: "approved",
      chosenOptionId: "ship-compact-header",
      chosenOptionLabel: "Ship with the compact header",
      note: "Confirmed on narrow and tablet widths.",
      waitingSeconds: 175,
      slaMinutes: 15,
      wasOverdue: false
    },
    {
      dayFraction: 0.18,
      decisionId: "seed-queue-tests",
      code: "REQ-1029",
      ...auditAgentSnapshot(seedAgent("github-copilot")),
      urgency: "medium",
      title: "Add tests for the queue sorting edge cases",
      question: "Should equal-urgency requests sort by arrival time or SLA remaining?",
      action: "changes_requested",
      chosenOptionId: "sort-arrival",
      chosenOptionLabel: "Sort equal urgency by arrival time",
      note: "Add a tie-break test for identical timestamps.",
      waitingSeconds: 160,
      slaMinutes: 15,
      wasOverdue: false
    },
    {
      dayFraction: 0.07,
      decisionId: "seed-shared-fields",
      code: "REQ-1026",
      ...auditAgentSnapshot(seedAgent("cursor")),
      urgency: "medium",
      title: "Replace the shared settings fields",
      question: "Should the settings refactor replace the shared input components this week?",
      action: "rejected",
      chosenOptionId: null,
      chosenOptionLabel: "All options rejected",
      note: "Keep the current fields stable until the settings view ships.",
      waitingSeconds: 140,
      slaMinutes: 15,
      wasOverdue: false
    }
  ];
  return seeds.map(({ dayFraction, ...seed }, index) => ({
    ...seed,
    id: `seed-audit-${index + 1}`,
    decidedAt: dayStart.getTime() + Math.floor(elapsed * dayFraction)
  }));
}

// lib/requests.ts
var STORAGE_KEY = "decision-desk-workspace-v1";
function isUsableStoredDecision(value) {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const decision = value;
  return typeof decision.id === "string" && typeof decision.agentId === "string" && typeof decision.agentName === "string" && typeof decision.agentRole === "string" && typeof decision.agentColor === "string" && typeof decision.agentMonogram === "string" && Array.isArray(decision.options);
}
function readStoredState(now, snapshot) {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = snapshot ?? window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    if (parsed.version !== 1 || parsed.savedDay !== localDayKey(now) || !Array.isArray(parsed.decisions) || !parsed.decisions.every(isUsableStoredDecision) || !Array.isArray(parsed.audit) || typeof parsed.tick !== "number") {
      return null;
    }
    return {
      version: 1,
      savedDay: parsed.savedDay,
      tick: parsed.tick,
      decisions: parsed.decisions,
      audit: parsed.audit
    };
  } catch {
    return null;
  }
}
function checkRequest(input) {
  if (typeof input?.title !== "string" || !input.title.trim() || input.title.length > 100)
    return { refusal: "Enter a title of 1 to 100 characters." };
  if (typeof input.question !== "string" || !input.question.trim() || input.question.length > 400)
    return { refusal: "Enter a question of 1 to 400 characters." };
  return { Title: input.title.trim(), Question: input.question.trim() };
}
function createRequest(input) {
  const id = crypto.randomUUID();
  return {
    id,
    code: "REQ-" + id.slice(0, 8).toUpperCase(),
    agentId: "inbox",
    agentName: "Inbox",
    agentRole: "Submitted request",
    agentColor: "#245a48",
    agentMonogram: "IN",
    urgency: "medium",
    title: input.title.trim(),
    question: input.question.trim(),
    happened: "Submitted for local review.",
    source: "Decision Desk",
    waitingSince: Date.now(),
    slaMinutes: 60,
    options: [{
      id: "proceed",
      label: "Proceed as requested",
      impact: "Record approval locally.",
      risk: "Review the request before proceeding.",
      riskLevel: "medium"
    }],
    recommendationOptionId: "proceed",
    recommendationReason: "Only proceed if the request is clear and acceptable."
  };
}
function savePartnerRequest(input) {
  const check = checkRequest(input);
  if (check.refusal) return { ok: false, reason: check.refusal };
  const now = Date.now();
  const request = createRequest(input);
  try {
    const { decisions, audit, tick, savedDay, version } = readStoredState(now) ?? createInitialState(now);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      version,
      savedDay,
      tick,
      audit,
      decisions: [request, ...decisions]
    }));
    return { ok: true, code: request.code, status: "Queued locally" };
  } catch {
    return { ok: false, reason: "Could not save to local browser storage." };
  }
}
export {
  STORAGE_KEY,
  checkRequest,
  createInitialState,
  createRequest,
  readStoredState,
  savePartnerRequest
};
