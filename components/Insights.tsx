"use client";

import { STAGES, type Application } from "@/lib/types";
import { daysUntil, parseISO, relativeDay, urgency } from "@/lib/format";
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

  const upcoming = applications
    .filter((app) => {
      if (app.stage === "rejected") return false;
      const days = daysUntil(app.next_action_on);
      return days !== null && days > 0;
    })
    .sort((a, b) => (a.next_action_on ?? "").localeCompare(b.next_action_on ?? ""))
    .slice(0, 6);

  const months = buildMonths(applications);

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

      <div className="panel-grid">
        <div className="panel">
          <h2 className="panel__title">Applications by month</h2>
          <div className="months">
            {months.map((month) => (
              <div key={month.key} className="month">
                <span className="month__count">{month.count || ""}</span>
                <span
                  className="month__bar"
                  style={{
                    height: `${month.count ? Math.max((month.count / months.max) * 100, 8) : 0}%`,
                    background: month.current ? "var(--ink)" : "var(--line-strong)",
                  }}
                  title={`${month.count} application${month.count === 1 ? "" : "s"} in ${month.full}`}
                />
                <span className="month__label">{month.label}</span>
              </div>
            ))}
          </div>
          <p className="stat__note" style={{ marginTop: 12 }}>
            When the season actually got busy, counted from the applied date.
          </p>
        </div>

        <div className="panel">
          <h2 className="panel__title">Next up</h2>
          <div className="next-list">
            {upcoming.length === 0 ? (
              <p style={{ fontSize: 12, color: "var(--ink-3)", margin: 0 }}>
                Nothing scheduled ahead. Add a next step to an application to fill this.
              </p>
            ) : (
              upcoming.map((app) => (
                <button key={app.id} type="button" className="next-row" onClick={() => onOpen(app.id)}>
                  <span style={{ minWidth: 0, flex: 1 }}>
                    <span className="next-row__company">{app.company}</span>
                    <span className="next-row__action">{app.next_action ?? app.role}</span>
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

type MonthBucket = {
  key: string;
  label: string;
  full: string;
  count: number;
  current: boolean;
};

function buildMonths(applications: Application[]): MonthBucket[] & { max: number } {
  const now = new Date();
  const buckets: MonthBucket[] = [];
  for (let i = 5; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: date.toLocaleDateString("en-GB", { month: "short" }),
      full: date.toLocaleDateString("en-GB", { month: "long", year: "numeric" }),
      count: 0,
      current: i === 0,
    });
  }

  for (const app of applications) {
    const applied = parseISO(app.applied_on);
    if (!applied) continue;
    const bucket = buckets.find(
      (item) => item.key === `${applied.getFullYear()}-${applied.getMonth()}`,
    );
    if (bucket) bucket.count += 1;
  }

  const max = Math.max(1, ...buckets.map((bucket) => bucket.count));
  return Object.assign(buckets, { max });
}
