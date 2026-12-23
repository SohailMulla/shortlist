"use client";

import { STAGES, type Application } from "@/lib/types";
import { daysUntil, relativeDay, urgency } from "@/lib/format";
import { IconClock } from "./icons";

export default function Insights({
  applications,
  onOpen,
}: {
  applications: Application[];
  onOpen: (id: string) => void;
}) {
  const total = applications.length;
  const counts = STAGES.map((stage) => ({
    ...stage,
    count: applications.filter((app) => app.stage === stage.id).length,
  }));
  const offers = applications.filter((app) => app.stage === "offer").length;
  const rejected = applications.filter((app) => app.stage === "rejected").length;
  const responded = applications.filter((app) =>
    ["shortlisted", "interview", "offer"].includes(app.stage),
  ).length;
  const active = total - rejected;
  const responseRate = total ? Math.round((responded / total) * 100) : 0;
  const thisWeek = applications.filter((app) => {
    const days = daysUntil(app.next_action_on);
    return days !== null && days >= 0 && days <= 7 && app.stage !== "rejected";
  }).length;
  const max = Math.max(1, ...counts.map((count) => count.count));

  const attention = applications
    .filter((app) => {
      if (app.stage === "rejected") return false;
      const days = daysUntil(app.next_action_on);
      return days !== null && days <= 0;
    })
    .sort((a, b) => (a.next_action_on ?? "").localeCompare(b.next_action_on ?? ""))
    .slice(0, 6);

  return (
    <div className="insights">
      <div className="stat-row">
        <div className="stat">
          <div className="stat__label">Applications</div>
          <div className="stat__value">{total}</div>
          <div className="stat__note">{active} still open</div>
        </div>
        <div className="stat">
          <div className="stat__label">Response rate</div>
          <div className="stat__value">{responseRate}%</div>
          <div className="stat__note">{responded} moved past screening</div>
        </div>
        <div className="stat">
          <div className="stat__label">Offers</div>
          <div className="stat__value">{offers}</div>
          <div className="stat__note">{rejected} closed out</div>
        </div>
        <div className="stat">
          <div className="stat__label">Due this week</div>
          <div className="stat__value">{thisWeek}</div>
          <div className="stat__note">Next steps in the next 7 days</div>
        </div>
      </div>

      <div className="panel-grid">
        <div className="panel">
          <h2 className="panel__title">Pipeline</h2>
          <div className="funnel">
            {counts.map((stage) => (
              <div key={stage.id} className="funnel__row">
                <span className="funnel__name">
                  <span
                    className="column__dot"
                    style={{ background: `var(--stage-${stage.id})`, display: "inline-block" }}
                  />
                  {stage.label}
                </span>
                <span className="funnel__bar">
                  <span
                    className="funnel__fill"
                    style={{
                      width: `${Math.max((stage.count / max) * 100, stage.count ? 6 : 0)}%`,
                      background: `var(--stage-${stage.id})`,
                      opacity: 0.85,
                    }}
                  />
                </span>
                <span className="funnel__num">
                  <b>{stage.count}</b>
                  {total ? ` · ${Math.round((stage.count / total) * 100)}%` : ""}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <h2 className="panel__title">Needs attention</h2>
          <div className="attention-list">
            {attention.length === 0 ? (
              <p style={{ fontSize: 12, color: "var(--ink-3)", margin: 0 }}>
                Nothing overdue or due today. Good place to be.
              </p>
            ) : (
              attention.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  className="attention-row"
                  onClick={() => onOpen(app.id)}
                >
                  <span style={{ minWidth: 0, flex: 1 }}>
                    <span className="attention-row__company">{app.company}</span>
                    <span className="attention-row__action" style={{ display: "block" }}>
                      {app.next_action ?? "No next step set"}
                    </span>
                  </span>
                  <span className="due" data-urgency={urgency(app.next_action_on)}>
                    <IconClock size={10} />
                    {relativeDay(app.next_action_on)}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
