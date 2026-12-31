import { registerReads } from "../site-actions.js";
import { createInitialState } from "../requests.js";
import { WriteWindow } from "./write-window.js";

export function registerActions(actions) {
  registerReads(actions, createInitialState, true);
  actions.register(WriteWindow.definition());
}
