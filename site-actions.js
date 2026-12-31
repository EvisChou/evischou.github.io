import { checkRequest } from "./requests.js";

export const outcomes = {
  approve: "approved", reject: "rejected", request_changes: "changes_requested",
};

function schema(properties) {
  return { type: "object", properties, required: Object.keys(properties), additionalProperties: false };
}

export const requestSchema = schema({
  title: { type: "string", minLength: 1, maxLength: 100, description: "Short request title, without personal data." },
  question: { type: "string", minLength: 1, maxLength: 400, description: "What should be decided? Omit personal data." },
});

export function registerReads(actions, read, seed = false) {
  for (const [name, field, subject] of [
    ["get_decision_queue", "decisions", "pending requests with IDs, urgency, timing and options"],
    ["get_agent_roster", "agents", "agents, roles, tasks and status"],
    ["get_audit_log", "audit", "past decisions with outcomes and notes"],
  ]) {
    actions.register({
      name, effect: "read", inputSchema: schema({}),
      description: "Read " + subject + (seed ? " from public sample data only. No access to the visitor's workspace." : " from this browser's workspace. Refresh each turn."),
      ...(seed && { availability: "bridge", callerOrigins: ["*"] }),
      execute() {
        const now = Date.now();
        return { source: seed ? "Public seed data only" : "Local workspace", now, [field]: read(now)[field] };
      },
    });
  }
}

export function review(action, args) {
  if (action === "create_request") return checkRequest(args);
  return window.decisionDesk.review(outcomes[action], args.id, args.optionId, args.note);
}

export function registerActions(actions) {
  registerReads(actions, () => window.decisionDesk.getState());
  actions.register({
    name: "create_request", effect: "irreversible", inputSchema: requestSchema,
    description: "Only on request, add a medium priority decision to this browser after confirmation. Returns its code. No personal data.",
    execute: args => window.decisionDesk.submit(args),
  });
  for (const [name, outcome] of Object.entries(outcomes)) {
    actions.register({
      name, effect: "irreversible",
      description: "Only on explicit request, " + name.replace("_", " ") + " after confirmation. Read website_get_decision_queue again first. Removes the request and records the outcome locally. Returns code and outcome.",
      inputSchema: schema({
        id: { type: "string", description: "Pending decision id from the queue." },
        optionId: { type: "string", description: "Selected option id. For rejection use recommendationOptionId, all options will be rejected." },
        note: { type: "string", maxLength: 240, description: "Visitor's note or empty string." },
      }),
      execute: args => window.decisionDesk.resolveDecision(outcome, args.id, args.optionId, args.note),
    });
  }
}
