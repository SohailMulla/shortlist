"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Application, ApplicationInput, Round, Stage, Workspace } from "@/lib/types";
import { STAGES } from "@/lib/types";
import { daysUntil, stageCounts } from "@/lib/format";
import {
  createApplicationAction,
  createRoundAction,
  deleteApplicationAction,
  deleteRoundAction,
  resetDemoAction,
  updateApplicationAction,
  updateRoundAction,
} from "@/app/actions";
import Board from "./Board";
import Drawer from "./Drawer";
import NewApplication from "./NewApplication";
import Deadlines from "./Deadlines";
import Insights from "./Insights";
import { IconBoard, IconCalendar, IconChart, IconPlus, IconReset, IconSearch } from "./icons";

type View = "pipeline" | "deadlines" | "insights";

export default function AppShell({
  initial,
  backend,
}: {
  initial: Workspace;
  backend: "supabase" | "file";
}) {
  const [applications, setApplications] = useState<Application[]>(initial.applications);
  const [rounds, setRounds] = useState<Round[]>(initial.rounds);
  const [view, setView] = useState<View>("pipeline");
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "Internship" | "Full-time">("all");
  const [attentionOnly, setAttentionOnly] = useState(false);
  const [sort, setSort] = useState("deadline");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState<Stage | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const notify = (message: string) => setToast(message);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;
      if (event.key === "/" && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key.toLowerCase() === "n" && !typing) {
        event.preventDefault();
        setCreating("applied");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const counts = stageCounts(applications);
  const total = applications.length;
  const rejected = counts.rejected;
  const active = total - rejected;
  const needsAttention = applications.filter((app) => {
    if (app.stage === "rejected") return false;
    const days = daysUntil(app.next_action_on);
    return days !== null && days <= 0;
  }).length;
  const dueThisWeek = applications.filter((app) => {
    if (app.stage === "rejected") return false;
    const days = daysUntil(app.next_action_on);
    return days !== null && days >= 0 && days <= 7;
  }).length;
  const overdue = applications.filter((app) => {
    if (app.stage === "rejected") return false;
    const days = daysUntil(app.next_action_on);
    return days !== null && days < 0;
  }).length;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return applications.filter((app) => {
      if (q) {
        const haystack = `${app.company} ${app.role} ${app.location ?? ""} ${app.source ?? ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (typeFilter !== "all" && app.employment_type !== typeFilter) return false;
      if (attentionOnly) {
        const days = daysUntil(app.next_action_on);
        if (app.stage === "rejected" || days === null || days > 0) return false;
      }
      return true;
    });
  }, [applications, query, typeFilter, attentionOnly]);

  const selected = applications.find((app) => app.id === selectedId) ?? null;

  async function addApplication(input: ApplicationInput) {
    const result = await createApplicationAction(input as unknown as Record<string, unknown>);
    if (!result.ok) return { ok: false, error: result.error };
    setApplications((current) => [...current, result.data]);
    notify(`${result.data.company} added to Applied`);
    setSelectedId(result.data.id);
    return { ok: true };
  }

  async function patchApplication(id: string, patch: Partial<Application>) {
    const snapshot = applications.find((app) => app.id === id);
    setApplications((current) =>
      current.map((app) => (app.id === id ? { ...app, ...patch } : app)),
    );
    const result = await updateApplicationAction(id, patch as Record<string, unknown>);
    if (!result.ok) {
      if (snapshot) {
        setApplications((current) => current.map((app) => (app.id === id ? snapshot : app)));
      }
      notify(result.error);
      return;
    }
    setApplications((current) => current.map((app) => (app.id === id ? result.data : app)));
  }

  async function moveApplication(id: string, stage: Stage) {
    const app = applications.find((item) => item.id === id);
    if (!app || app.stage === stage) return;
    await patchApplication(id, { stage });
    const label = STAGES.find((item) => item.id === stage)?.label ?? stage;
    notify(`${app.company} moved to ${label}`);
  }

  async function removeApplication(id: string) {
    const app = applications.find((item) => item.id === id);
    if (!app) return;
    if (!window.confirm(`Delete the ${app.company} application? This also removes its rounds.`)) return;
    setApplications((current) => current.filter((item) => item.id !== id));
    setRounds((current) => current.filter((round) => round.application_id !== id));
    setSelectedId(null);
    const result = await deleteApplicationAction(id);
    if (!result.ok) {
      notify(result.error);
      return;
    }
    notify(`${app.company} deleted`);
  }

  async function addRound(
    applicationId: string,
    input: { name: string; scheduled_at: string | null; mode: string | null },
  ) {
    const result = await createRoundAction(applicationId, input as Record<string, unknown>);
    if (!result.ok) {
      notify(result.error);
      return;
    }
    setRounds((current) => [...current, result.data]);
    notify("Round added");
  }

  async function patchRound(id: string, patch: Partial<Round>) {
    setRounds((current) => current.map((round) => (round.id === id ? { ...round, ...patch } : round)));
    const result = await updateRoundAction(id, patch as Record<string, unknown>);
    if (!result.ok) {
      notify(result.error);
      return;
    }
    setRounds((current) => current.map((round) => (round.id === id ? result.data : round)));
  }

  async function removeRound(id: string) {
    setRounds((current) => current.filter((round) => round.id !== id));
    const result = await deleteRoundAction(id);
    if (!result.ok) notify(result.error);
  }

  async function resetDemo() {
    if (!window.confirm("Reset this workspace back to the sample season?")) return;
    const result = await resetDemoAction();
    if (!result.ok) {
      notify(result.error);
      return;
    }
    setApplications(result.data.applications);
    setRounds(result.data.rounds);
    setSelectedId(null);
    notify("Workspace reset to sample data");
  }

  const heading =
    view === "pipeline"
      ? {
          title: "Pipeline",
          sub: (
            <>
              <span>{total} applications</span>
              <span className="sep" />
              <span>{active} still open</span>
              <span className="sep" />
              <span style={{ color: needsAttention ? "var(--danger)" : undefined }}>
                {needsAttention} need attention today
              </span>
            </>
          ),
        }
      : view === "deadlines"
        ? {
            title: "Deadlines",
            sub: (
              <>
                <span>{dueThisWeek} due in the next 7 days</span>
                <span className="sep" />
                <span style={{ color: overdue ? "var(--danger)" : undefined }}>{overdue} overdue</span>
              </>
            ),
          }
        : {
            title: "Insights",
            sub: (
              <>
                <span>Placement season 2026–27</span>
                <span className="sep" />
                <span>{active} applications in play</span>
              </>
            ),
          };

  return (
    <div className="app">
      <aside className="rail">
        <div className="rail__brand">
          <span className="rail__mark" aria-hidden>
            <span />
          </span>
          <div>
            <div className="rail__kicker">Placement OS</div>
            <div className="rail__title">Shortlist</div>
          </div>
        </div>

        <nav className="rail__nav" aria-label="Views">
          <button
            type="button"
            className="rail__link"
            data-active={view === "pipeline"}
            onClick={() => setView("pipeline")}
          >
            <IconBoard /> Pipeline <span className="rail__count">{total}</span>
          </button>
          <button
            type="button"
            className="rail__link"
            data-active={view === "deadlines"}
            onClick={() => setView("deadlines")}
          >
            <IconCalendar /> Deadlines{" "}
            <span className="rail__count" style={{ color: overdue ? "#e2a08f" : undefined }}>
              {dueThisWeek + overdue}
            </span>
          </button>
          <button
            type="button"
            className="rail__link"
            data-active={view === "insights"}
            onClick={() => setView("insights")}
          >
            <IconChart /> Insights
          </button>
        </nav>

        <div className="rail__section">
          <div className="rail__label">This season</div>
          <div className="rail__stat">
            <span>Shortlisted</span>
            <b>{counts.shortlisted}</b>
          </div>
          <div className="rail__stat">
            <span>In interviews</span>
            <b>{counts.interview}</b>
          </div>
          <div className="rail__stat">
            <span>Offers</span>
            <b>{counts.offer}</b>
          </div>
        </div>

        <div className="rail__foot">
          <p className="rail__note">
            Demo workspace. Companies and people here are fictional.
            {backend === "file" ? " Local storage mode." : " Data in Supabase."}
          </p>
          <button type="button" className="rail__reset" onClick={resetDemo}>
            <IconReset /> Reset sample data
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar__crumbs">
            Season 2026–27 <span aria-hidden>/</span> <b>{heading.title}</b>
          </div>
          <div className="topbar__spacer" />
          <div className="search">
            <IconSearch />
            <input
              ref={searchRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search company, role, source"
              aria-label="Search applications"
            />
            <kbd>/</kbd>
          </div>
          <button type="button" className="btn btn--primary" onClick={() => setCreating("applied")}>
            <IconPlus size={13} /> <span className="new-label">New application</span>
          </button>
        </header>

        <main className="content">
          <div className="page-head">
            <div>
              <h1 className="page-head__title">{heading.title}</h1>
              <p className="page-head__sub">{heading.sub}</p>
            </div>
          </div>

          {view === "pipeline" ? (
            <>
              <div className="filters">
                {(["all", "Internship", "Full-time"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    className="chip"
                    data-active={typeFilter === option}
                    onClick={() => setTypeFilter(option)}
                  >
                    {option === "all" ? "All roles" : option}
                  </button>
                ))}
                <span className="filters__divider" aria-hidden />
                <button
                  type="button"
                  className="chip"
                  data-active={attentionOnly}
                  onClick={() => setAttentionOnly((value) => !value)}
                >
                  Needs attention
                </button>
                <span className="filters__divider" aria-hidden />
                <select
                  className="select"
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  aria-label="Sort applications"
                >
                  <option value="deadline">Sort: deadline</option>
                  <option value="applied">Sort: recently applied</option>
                  <option value="company">Sort: company A–Z</option>
                  <option value="role">Sort: role</option>
                </select>
                <span style={{ marginLeft: "auto", fontSize: 11.5, color: "var(--ink-3)" }}>
                  {visible.length} shown
                </span>
              </div>

              {total === 0 ? (
                <div className="empty">
                  <h2>Start with one application</h2>
                  <p>
                    Add the company and role. Shortlist tracks the stage, the next step and the date it
                    is due, so nothing slips while the season runs.
                  </p>
                  <button type="button" className="btn btn--primary" onClick={() => setCreating("applied")}>
                    <IconPlus size={13} /> New application
                  </button>
                </div>
              ) : (
                <Board
                  applications={[...visible].sort(sortApplications(sort))}
                  rounds={rounds}
                  onOpen={setSelectedId}
                  onMove={moveApplication}
                  onAdd={(stage) => setCreating(stage)}
                />
              )}
            </>
          ) : null}

          {view === "deadlines" ? (
            <Deadlines applications={visible} onOpen={setSelectedId} />
          ) : null}

          {view === "insights" ? <Insights applications={applications} onOpen={setSelectedId} /> : null}
        </main>

        <nav className="mobile-tabs" aria-label="Views">
          <button type="button" data-active={view === "pipeline"} onClick={() => setView("pipeline")}>
            <IconBoard size={17} /> Pipeline
          </button>
          <button type="button" data-active={view === "deadlines"} onClick={() => setView("deadlines")}>
            <IconCalendar size={17} /> Deadlines
          </button>
          <button type="button" data-active={view === "insights"} onClick={() => setView("insights")}>
            <IconChart size={17} /> Insights
          </button>
        </nav>
      </div>

      {selected ? (
        <Drawer
          app={selected}
          rounds={rounds}
          onClose={() => setSelectedId(null)}
          onPatch={(patch) => patchApplication(selected.id, patch)}
          onDelete={() => removeApplication(selected.id)}
          onAddRound={(input) => addRound(selected.id, input)}
          onPatchRound={patchRound}
          onDeleteRound={removeRound}
        />
      ) : null}

      {creating ? (
        <NewApplication
          initialStage={creating}
          onClose={() => setCreating(null)}
          onSubmit={addApplication}
        />
      ) : null}

      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  );
}

function sortApplications(sort: string) {
  return (a: Application, b: Application) => {
    switch (sort) {
      case "company":
        return a.company.localeCompare(b.company);
      case "role":
        return a.role.localeCompare(b.role);
      case "applied":
        return (b.applied_on ?? "").localeCompare(a.applied_on ?? "");
      default: {
        const av = a.next_action_on ?? "9999-12-31";
        const bv = b.next_action_on ?? "9999-12-31";
        return av.localeCompare(bv) || a.company.localeCompare(b.company);
      }
    }
  };
}
