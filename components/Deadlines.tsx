"use client";

import type { Application } from "@/lib/types";
import { daysUntil, formatDate, initials, relativeDay, urgency, weekday } from "@/lib/format";
import { IconClock } from "./icons";

type Group = {
  key: string;
  label: string;
  tone: "danger" | "warn" | "plain";
  caption: string;
  items: Application[];
};

export default function Deadlines({
  applications,
  onOpen,
}: {
  applications: Application[];
  onOpen: (id: string) => void;
}) {
  const open = applications.filter((app) => app.stage !== "rejected");
  const dated = open.filter((app) => Boolean(app.next_action_on));
  const undated = open.filter((app) => !app.next_action_on);

  const bucket = (app: Application) => {
    const days = daysUntil(app.next_action_on);
    if (days === null) return "later";
    if (days < 0) return "overdue";
    if (days === 0) return "today";
    if (days <= 7) return "week";
    return "later";
  };

  const groups: Group[] = [
    { key: "overdue", label: "Overdue", tone: "danger", caption: "Past the date you set", items: [] },
    { key: "today", label: "Today", tone: "warn", caption: "Due before the day ends", items: [] },
    { key: "week", label: "Next 7 days", tone: "plain", caption: "This week's load", items: [] },
    { key: "later", label: "Later", tone: "plain", caption: "Booked but not urgent", items: [] },
  ];

  for (const app of dated) {
    const key = bucket(app);
    const group = groups.find((item) => item.key === key);
    group?.items.push(app);
  }

  for (const group of groups) {
    group.items.sort((a, b) => (a.next_action_on ?? "").localeCompare(b.next_action_on ?? ""));
  }

  const visible = groups.filter((group) => group.items.length > 0);

  return (
    <div className="agenda">
      {visible.map((group) => (
        <section key={group.key} className="agenda__group">
          <div className="agenda__label" data-tone={group.tone}>
            {group.label}
            <b>{group.items.length}</b>
          </div>
          <div className="agenda__items">
            {group.items.map((app) => (
              <button key={app.id} type="button" className="agenda__row" onClick={() => onOpen(app.id)}>
                <span className="mono" aria-hidden>
                  {initials(app.company)}
                </span>
                <span className="agenda__main">
                  <span className="agenda__company">{app.company}</span>
                  <span className="agenda__action">
                    {app.next_action ?? "No next step set"} · {app.role}
                  </span>
                </span>
                <span className="due" data-urgency={urgency(app.next_action_on)}>
                  <IconClock size={10} />
                  {relativeDay(app.next_action_on)}
                </span>
                <span className="agenda__date">
                  {weekday(app.next_action_on)} {formatDate(app.next_action_on)}
                </span>
              </button>
            ))}
          </div>
        </section>
      ))}

      {undated.length > 0 ? (
        <section className="agenda__group">
          <div className="agenda__label">
            No date
            <b>{undated.length}</b>
          </div>
          <div className="agenda__items">
            {undated.map((app) => (
              <button key={app.id} type="button" className="agenda__row" onClick={() => onOpen(app.id)}>
                <span className="mono" aria-hidden>
                  {initials(app.company)}
                </span>
                <span className="agenda__main">
                  <span className="agenda__company">{app.company}</span>
                  <span className="agenda__action">{app.next_action ?? "Nothing scheduled"}</span>
                </span>
                <span className="due" data-urgency="none">
                  Set a date
                </span>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {visible.length === 0 && undated.length === 0 ? (
        <div className="empty">
          <h2>Nothing on the clock</h2>
          <p>Every active application has a next step and none are overdue. Add a new application when the next opening lands.</p>
        </div>
      ) : null}
    </div>
  );
}
