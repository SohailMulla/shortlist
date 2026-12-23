import type { Application, ApplicationInput, Round, RoundInput, Workspace } from "./types";
import type { Store } from "./store";

type SeedRound = Omit<RoundInput, "application_id"> & { key: string };

type SeedEntry = { key: string; app: Omit<ApplicationInput, "id">; rounds: SeedRound[] };

function isoDay(offset: number, now: Date): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
  return `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, "0")}-${`${d.getDate()}`.padStart(2, "0")}`;
}

function isoStamp(offset: number, hour: number, minute: number, now: Date): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, hour, minute);
  return d.toISOString();
}

/**
 * A full placement season's worth of fictional applications. Every company here
 * is invented; nothing in this file refers to a real employer, recruiter or
 * person. Dates are generated relative to the day the demo is first opened so
 * the workspace always looks live.
 */
function sampleSeason(now: Date): SeedEntry[] {
  return [
    {
      key: "vantia",
      app: {
        company: "Vantia Systems",
        role: "Frontend Engineer Intern",
        location: "Bengaluru",
        work_mode: "Hybrid",
        employment_type: "Internship",
        stage: "interview",
        source: "Campus portal",
        applied_on: isoDay(-18, now),
        next_action: "Round 2 · System design with platform team",
        next_action_on: isoDay(2, now),
        link: "https://careers.example.com/vantia/frontend-intern",
        compensation: "₹40,000 / month",
        notes: "Panel cares about accessibility and render performance. Bring the design-system project.",
      },
      rounds: [
        { key: "vantia-1", name: "Round 1 · Screening call", scheduled_at: isoStamp(-12, 11, 0, now), mode: "Video", status: "cleared", notes: "30 min, went well." },
        { key: "vantia-2", name: "Round 2 · System design", scheduled_at: isoStamp(2, 11, 0, now), mode: "Video", status: "scheduled", notes: "60 min with two engineers." },
      ],
    },
    {
      key: "kestrel",
      app: {
        company: "Kestrel Mobility",
        role: "Graduate Engineer Trainee",
        location: "Pune",
        work_mode: "Onsite",
        employment_type: "Full-time",
        stage: "shortlisted",
        source: "Off-campus",
        applied_on: isoDay(-12, now),
        next_action: "Online assessment (90 minutes)",
        next_action_on: isoDay(1, now),
        link: "https://kestrel.example.com/jobs/get-2027",
        compensation: "₹12.0 LPA",
        notes: "Assessment link expires 24h after it opens. Two DSA problems plus a debugging section.",
      },
      rounds: [
        { key: "kestrel-1", name: "Online assessment", scheduled_at: isoStamp(1, 18, 30, now), mode: "Test", status: "scheduled", notes: null },
      ],
    },
    {
      key: "lumen",
      app: {
        company: "Lumen Analytics",
        role: "Data Platform Intern",
        location: "Mumbai",
        work_mode: "Hybrid",
        employment_type: "Internship",
        stage: "applied",
        source: "LinkedIn",
        applied_on: isoDay(-4, now),
        next_action: "Follow up with recruiter",
        next_action_on: isoDay(3, now),
        link: "https://lumen.example.com/careers/data-platform-intern",
        compensation: "₹35,000 / month",
        notes: "Referral from a senior. Recruiter said shortlists go out in two weeks.",
      },
      rounds: [],
    },
    {
      key: "meridian",
      app: {
        company: "Meridian Fintech",
        role: "Full Stack Developer Intern",
        location: "Mumbai",
        work_mode: "Onsite",
        employment_type: "Internship",
        stage: "interview",
        source: "Campus portal",
        applied_on: isoDay(-21, now),
        next_action: "HR round",
        next_action_on: isoDay(5, now),
        link: "https://meridian.example.com/careers",
        compensation: "₹45,000 / month",
        notes: "Take-home scored well. HR round covers notice period and relocation.",
      },
      rounds: [
        { key: "meridian-1", name: "Round 1 · DSA", scheduled_at: isoStamp(-14, 10, 0, now), mode: "Video", status: "cleared", notes: "Two mediums, both clean." },
        { key: "meridian-2", name: "Round 2 · Take-home review", scheduled_at: isoStamp(-6, 16, 0, now), mode: "Video", status: "cleared", notes: null },
        { key: "meridian-3", name: "HR round", scheduled_at: isoStamp(5, 12, 0, now), mode: "Phone", status: "scheduled", notes: null },
      ],
    },
    {
      key: "polaris",
      app: {
        company: "Polaris Cloud",
        role: "Platform Engineering Intern",
        location: "Remote",
        work_mode: "Remote",
        employment_type: "Internship",
        stage: "offer",
        source: "Cold apply",
        applied_on: isoDay(-30, now),
        next_action: "Reply to offer letter",
        next_action_on: isoDay(4, now),
        link: "https://polaris.example.com/careers/platform-intern",
        compensation: "₹55,000 / month",
        notes: "Offer valid for 7 days. Six-month internship with a conversion review at month five.",
      },
      rounds: [
        { key: "polaris-1", name: "Round 1 · Platform fundamentals", scheduled_at: isoStamp(-20, 15, 0, now), mode: "Video", status: "cleared", notes: null },
        { key: "polaris-2", name: "Round 2 · Pairing", scheduled_at: isoStamp(-13, 15, 0, now), mode: "Video", status: "cleared", notes: null },
        { key: "polaris-3", name: "Offer call", scheduled_at: isoStamp(-5, 17, 0, now), mode: "Phone", status: "cleared", notes: "Verbal offer confirmed by email." },
      ],
    },
    {
      key: "arbor",
      app: {
        company: "Arbor Health",
        role: "Software Engineer Intern",
        location: "Hyderabad",
        work_mode: "Onsite",
        employment_type: "Internship",
        stage: "rejected",
        source: "Campus portal",
        applied_on: isoDay(-25, now),
        next_action: null,
        next_action_on: null,
        link: "https://arbor.example.com/careers",
        compensation: "₹30,000 / month",
        notes: "Rejected after round 1. Feedback: deepen data structures before the next attempt.",
      },
      rounds: [
        { key: "arbor-1", name: "Round 1 · Technical", scheduled_at: isoStamp(-19, 11, 0, now), mode: "Video", status: "rejected", notes: "Graph question went sideways." },
      ],
    },
    {
      key: "trellis",
      app: {
        company: "Trellis Retail",
        role: "Frontend Developer",
        location: "Bengaluru",
        work_mode: "Hybrid",
        employment_type: "Full-time",
        stage: "applied",
        source: "Referral",
        applied_on: isoDay(-2, now),
        next_action: "Portfolio review call",
        next_action_on: isoDay(6, now),
        link: "https://trellis.example.com/jobs/frontend",
        compensation: "₹10.5 LPA",
        notes: "Referral from a batchmate. Team owns the storefront checkout.",
      },
      rounds: [],
    },
    {
      key: "harbor",
      app: {
        company: "Harbor Payments",
        role: "SDE Intern",
        location: "Mumbai",
        work_mode: "Onsite",
        employment_type: "Internship",
        stage: "shortlisted",
        source: "Campus portal",
        applied_on: isoDay(-9, now),
        next_action: "Submit coding assignment",
        next_action_on: isoDay(-1, now),
        link: "https://harbor.example.com/careers/sde-intern",
        compensation: "₹50,000 / month",
        notes: "Assignment is a payments reconciliation service. Deadline slipped — ask for an extension today.",
      },
      rounds: [
        { key: "harbor-1", name: "Coding assignment", scheduled_at: isoStamp(-1, 23, 59, now), mode: "Take-home", status: "pending", notes: "Two days of work, roughly." },
      ],
    },
    {
      key: "nimbus",
      app: {
        company: "Nimbus Robotics",
        role: "Robotics Software Intern",
        location: "Pune",
        work_mode: "Onsite",
        employment_type: "Internship",
        stage: "applied",
        source: "Company site",
        applied_on: isoDay(-1, now),
        next_action: "Applications close",
        next_action_on: isoDay(8, now),
        link: "https://nimbus.example.com/jobs/robotics-software-intern",
        compensation: "₹28,000 / month",
        notes: "C++ heavy. Worth brushing up before any call.",
      },
      rounds: [],
    },
    {
      key: "sable",
      app: {
        company: "Sable & Co",
        role: "Junior Developer",
        location: "Remote",
        work_mode: "Remote",
        employment_type: "Full-time",
        stage: "rejected",
        source: "Job board",
        applied_on: isoDay(-33, now),
        next_action: null,
        next_action_on: null,
        link: "https://sable.example.com/careers",
        compensation: "₹8.0 LPA",
        notes: "Closed — they hired internally.",
      },
      rounds: [],
    },
    {
      key: "verdant",
      app: {
        company: "Verdant Labs",
        role: "Product Engineer Intern",
        location: "Bengaluru",
        work_mode: "Hybrid",
        employment_type: "Internship",
        stage: "interview",
        source: "Cold apply",
        applied_on: isoDay(-15, now),
        next_action: "Final round with founder",
        next_action_on: isoDay(0, now),
        link: "https://verdant.example.com/careers/product-engineer-intern",
        compensation: "₹42,000 / month",
        notes: "Founder wants a walkthrough of one shipped project end to end.",
      },
      rounds: [
        { key: "verdant-1", name: "Round 1 · Product sense", scheduled_at: isoStamp(-8, 14, 0, now), mode: "Video", status: "cleared", notes: null },
        { key: "verdant-2", name: "Final round · Founder", scheduled_at: isoStamp(0, 15, 0, now), mode: "Video", status: "scheduled", notes: "Bring the shipped project, not slides." },
      ],
    },
    {
      key: "quarry",
      app: {
        company: "Quarry Data",
        role: "Backend Intern",
        location: "Mumbai",
        work_mode: "Onsite",
        employment_type: "Internship",
        stage: "applied",
        source: "Campus portal",
        applied_on: isoDay(-6, now),
        next_action: "Online assessment link expires",
        next_action_on: isoDay(11, now),
        link: "https://quarry.example.com/careers/backend-intern",
        compensation: "₹32,000 / month",
        notes: null,
      },
      rounds: [],
    },
  ];
}

export async function seedWorkspace(store: Store, sessionId: string): Promise<Workspace> {
  const now = new Date();
  const stamp = now.toISOString();
  const applications: Application[] = [];
  const rounds: Round[] = [];

  for (const entry of sampleSeason(now)) {
    const appId = crypto.randomUUID();
    applications.push({
      ...entry.app,
      id: appId,
      created_at: stamp,
      updated_at: stamp,
    });
    for (const round of entry.rounds) {
      const { key: _key, ...rest } = round;
      rounds.push({ ...rest, id: crypto.randomUUID(), application_id: appId });
    }
  }

  await store.seed(sessionId, applications, rounds);
  // Return the rows we just wrote rather than re-reading them: a brand new
  // Supabase project can serve a slightly stale read immediately after an
  // insert, which would render an empty board on a visitor's first request.
  return { applications, rounds };
}

export async function ensureSeeded(store: Store, sessionId: string): Promise<Workspace> {
  const workspace = await store.listWorkspace(sessionId);
  if (workspace.applications.length > 0) return workspace;
  return seedWorkspace(store, sessionId);
}
