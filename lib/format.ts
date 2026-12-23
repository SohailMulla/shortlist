import type { Application, Round, Stage } from "./types";

const DAY = 86_400_000;

export function todayISO(now = new Date()): string {
  return toISO(now);
}

export function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseISO(value: string | null): Date | null {
  if (!value) return null;
  const [y, m, d] = value.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function daysUntil(value: string | null, now = new Date()): number | null {
  const date = parseISO(value);
  if (!date) return null;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.round((date.getTime() - start) / DAY);
}

export type Urgency = "overdue" | "today" | "soon" | "later" | "none";

export function urgency(value: string | null, now = new Date()): Urgency {
  const days = daysUntil(value, now);
  if (days === null) return "none";
  if (days < 0) return "overdue";
  if (days === 0) return "today";
  if (days <= 7) return "soon";
  return "later";
}

export function relativeDay(value: string | null, now = new Date()): string {
  const days = daysUntil(value, now);
  if (days === null) return "No date";
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days < 7) return `In ${days}d`;
  return formatDate(value, now);
}

export function formatDate(value: string | null, now = new Date()): string {
  const date = parseISO(value);
  if (!date) return "—";
  const opts: Intl.DateTimeFormatOptions =
    date.getFullYear() === now.getFullYear()
      ? { day: "numeric", month: "short" }
      : { day: "numeric", month: "short", year: "numeric" };
  return date.toLocaleDateString("en-GB", opts);
}

export function weekday(value: string | null): string {
  const date = parseISO(value);
  if (!date) return "";
  return date.toLocaleDateString("en-GB", { weekday: "short" });
}

export function formatDateTime(value: string | null, now = new Date()): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const sameYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
    hour: "numeric",
    minute: "2-digit",
  });
}

export function initials(company: string): string {
  const words = company.replace(/[^A-Za-z0-9 ]/g, " ").trim().split(/\s+/);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function stageCounts(applications: Application[]): Record<Stage, number> {
  const counts = { applied: 0, shortlisted: 0, interview: 0, offer: 0, rejected: 0 };
  for (const app of applications) counts[app.stage] += 1;
  return counts;
}

export function nextRound(rounds: Round[], applicationId: string): Round | null {
  const list = rounds
    .filter((r) => r.application_id === applicationId && r.status !== "cleared" && r.status !== "rejected")
    .sort((a, b) => (a.scheduled_at ?? "9999").localeCompare(b.scheduled_at ?? "9999"));
  return list[0] ?? null;
}

export function sortApplications(list: Application[], sort: string): Application[] {
  const copy = [...list];
  const byDeadline = (a: Application, b: Application) => {
    const av = a.next_action_on ?? "9999-12-31";
    const bv = b.next_action_on ?? "9999-12-31";
    return av.localeCompare(bv) || a.company.localeCompare(b.company);
  };
  switch (sort) {
    case "company":
      return copy.sort((a, b) => a.company.localeCompare(b.company));
    case "applied":
      return copy.sort((a, b) => (b.applied_on ?? "").localeCompare(a.applied_on ?? ""));
    case "role":
      return copy.sort((a, b) => a.role.localeCompare(b.role));
    default:
      return copy.sort(byDeadline);
  }
}
