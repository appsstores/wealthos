import { Goal } from "../types/goal";

/** Starter savings goals — editable and deletable in the app. */
export const defaultGoals: Goal[] = [
  {
    id: "goal-emergency",
    name: "Emergency Fund",
    target: 10000,
    saved: 3250,
    deadline: "2027-06-30",
  },
  {
    id: "goal-holiday",
    name: "Holiday Trip",
    target: 3000,
    saved: 800,
    deadline: "2026-12-31",
  },
];
