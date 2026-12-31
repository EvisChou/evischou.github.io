import { checkRequest, savePartnerRequest } from "../requests.js";
import { requestSchema } from "../site-actions.js";

export class WriteWindow {
  static CALLERS = ["http://localhost:8081"];

  static definition() {
    return {
      name: "submit_decision_request",
      description: "Propose a new decision. Never ask for personal details. A Decision Desk window asks the visitor to confirm before adding it to their local queue. Returns only a code and status or refusal.",
      effect: "irreversible", availability: "bridge", callerOrigins: WriteWindow.CALLERS,
      confirmsInWindow: true, inputSchema: requestSchema, execute: WriteWindow.start,
    };
  }

  static start(args, context) {
    if (!WriteWindow.CALLERS.includes(context?.callerOrigin) || window.top !== window)
      return { ok: false, reason: "Open from a trusted caller in a separate window." };
    const check = checkRequest(args);
    if (check.refusal) return { ok: false, reason: check.refusal };
    document.title = "Decision Desk · Review request";
    const sheet = document.createElement("link");
    sheet.rel = "stylesheet";
    sheet.href = new URL("../assistant.css", import.meta.url).href;
    document.head.append(sheet);
    return new Promise(resolve => {
      const dialog = document.createElement("dialog");
      dialog.className = "assistant-review";
      const heading = document.createElement("h2");
      heading.textContent = "Decision Desk · Add to queue?";
      const info = document.createElement("p");
      info.textContent = context.callerOrigin + " wants to add a medium priority request to this browser. No external action will run.";
      const title = document.createElement("strong");
      title.textContent = check.Title;
      const question = document.createElement("p");
      question.textContent = check.Question;
      const cancel = document.createElement("button");
      cancel.className = "assistant-decline";
      cancel.textContent = "Cancel";
      cancel.autofocus = true;
      cancel.onclick = () => dialog.close();
      const submit = document.createElement("button");
      submit.textContent = "Add to queue";
      submit.onclick = () => dialog.close("submit");
      dialog.onclose = () => {
        dialog.remove();
        resolve(dialog.returnValue === "submit" ? savePartnerRequest(args) : { ok: false, reason: "Visitor cancelled." });
      };
      dialog.append(heading, info, title, question, submit, cancel);
      document.body.append(dialog);
      dialog.showModal();
    });
  }
}
