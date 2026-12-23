import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { promises as fs } from "node:fs";
import path from "node:path";
import type {
  Application,
  ApplicationInput,
  ApplicationPatch,
  Round,
  RoundInput,
  Workspace,
} from "./types";
import { isStage } from "./types";

export interface Store {
  listWorkspace(sessionId: string): Promise<Workspace>;
  createApplication(sessionId: string, input: ApplicationInput): Promise<Application>;
  updateApplication(
    sessionId: string,
    id: string,
    patch: ApplicationPatch,
  ): Promise<Application | null>;
  deleteApplication(sessionId: string, id: string): Promise<void>;
  createRound(sessionId: string, input: RoundInput): Promise<Round>;
  updateRound(
    sessionId: string,
    id: string,
    patch: Partial<RoundInput>,
  ): Promise<Round | null>;
  deleteRound(sessionId: string, id: string): Promise<void>;
  seed(sessionId: string, applications: Application[], rounds: Round[]): Promise<void>;
  clear(sessionId: string): Promise<void>;
}

type Row = Record<string, unknown>;

function asString(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const text = String(value).trim();
  return text.length ? text : null;
}

function normalizeApplication(row: Row): Application {
  const stage = row.stage;
  return {
    id: String(row.id),
    company: String(row.company ?? "Untitled"),
    role: String(row.role ?? ""),
    location: asString(row.location),
    work_mode: (asString(row.work_mode) as Application["work_mode"]) ?? null,
    employment_type:
      (asString(row.employment_type) as Application["employment_type"]) ?? null,
    stage: isStage(stage) ? stage : "applied",
    source: asString(row.source),
    applied_on: asString(row.applied_on),
    next_action: asString(row.next_action),
    next_action_on: asString(row.next_action_on),
    link: asString(row.link),
    compensation: asString(row.compensation),
    notes: asString(row.notes),
    created_at: String(row.created_at ?? new Date().toISOString()),
    updated_at: String(row.updated_at ?? new Date().toISOString()),
  };
}

function normalizeRound(row: Row): Round {
  const status = asString(row.status);
  return {
    id: String(row.id),
    application_id: String(row.application_id),
    name: String(row.name ?? "Round"),
    scheduled_at: asString(row.scheduled_at),
    mode: asString(row.mode),
    status:
      status === "cleared" || status === "rejected" || status === "pending"
        ? status
        : "scheduled",
    notes: asString(row.notes),
  };
}

/* ------------------------------------------------------------------ */
/* Supabase (production path)                                          */
/* ------------------------------------------------------------------ */

// The schema is chosen at runtime, so the client type stays schema-agnostic.
let cachedClient: SupabaseClient<any, any, any, any, any> | null = null;

function supabase(): SupabaseClient {
  if (cachedClient) return cachedClient;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase environment variables are missing");
  cachedClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    // A dedicated schema keeps this app's tables away from anything else in the
    // same Supabase project. Defaults to the public schema.
    db: { schema: process.env.SUPABASE_SCHEMA || "public" },
  });
  return cachedClient;
}

const supabaseStore: Store = {
  async listWorkspace(sessionId) {
    const db = supabase();
    const [apps, rounds] = await Promise.all([
      db.from("applications").select("*").eq("session_id", sessionId),
      db.from("interview_rounds").select("*").eq("session_id", sessionId),
    ]);
    if (apps.error) throw new Error(apps.error.message);
    if (rounds.error) throw new Error(rounds.error.message);
    return {
      applications: (apps.data ?? []).map(normalizeApplication),
      rounds: (rounds.data ?? []).map(normalizeRound),
    };
  },

  async createApplication(sessionId, input) {
    const db = supabase();
    const now = new Date().toISOString();
    const { data, error } = await db
      .from("applications")
      .insert({ ...input, session_id: sessionId, created_at: now, updated_at: now })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return normalizeApplication(data as Row);
  },

  async updateApplication(sessionId, id, patch) {
    const db = supabase();
    const { data, error } = await db
      .from("applications")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("session_id", sessionId)
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? normalizeApplication(data as Row) : null;
  },

  async deleteApplication(sessionId, id) {
    const db = supabase();
    const { error } = await db
      .from("applications")
      .delete()
      .eq("session_id", sessionId)
      .eq("id", id);
    if (error) throw new Error(error.message);
  },

  async createRound(sessionId, input) {
    const db = supabase();
    const { data, error } = await db
      .from("interview_rounds")
      .insert({ ...input, session_id: sessionId })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return normalizeRound(data as Row);
  },

  async updateRound(sessionId, id, patch) {
    const db = supabase();
    const { data, error } = await db
      .from("interview_rounds")
      .update(patch)
      .eq("session_id", sessionId)
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? normalizeRound(data as Row) : null;
  },

  async deleteRound(sessionId, id) {
    const db = supabase();
    const { error } = await db
      .from("interview_rounds")
      .delete()
      .eq("session_id", sessionId)
      .eq("id", id);
    if (error) throw new Error(error.message);
  },

  async seed(sessionId, applications, rounds) {
    const db = supabase();
    if (applications.length) {
      const { error } = await db
        .from("applications")
        .insert(applications.map((a) => ({ ...a, session_id: sessionId })));
      if (error) throw new Error(error.message);
    }
    if (rounds.length) {
      const { error } = await db
        .from("interview_rounds")
        .insert(rounds.map((r) => ({ ...r, session_id: sessionId })));
      if (error) throw new Error(error.message);
    }
  },

  async clear(sessionId) {
    const db = supabase();
    const [apps, rounds] = await Promise.all([
      db.from("applications").delete().eq("session_id", sessionId),
      db.from("interview_rounds").delete().eq("session_id", sessionId),
    ]);
    if (apps.error) throw new Error(apps.error.message);
    if (rounds.error) throw new Error(rounds.error.message);
  },
};

/* ------------------------------------------------------------------ */
/* Local JSON file (development / offline path)                        */
/* ------------------------------------------------------------------ */

type FileShape = Record<string, { applications: Application[]; rounds: Round[] }>;

const DATA_DIR = process.env.SL_DATA_DIR ?? path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "workspace.json");

let writeQueue: Promise<unknown> = Promise.resolve();

async function readFile(): Promise<FileShape> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    return JSON.parse(raw) as FileShape;
  } catch {
    return {};
  }
}

function writeFile(data: FileShape): Promise<void> {
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
  });
  return writeQueue as Promise<void>;
}

function bucket(data: FileShape, sessionId: string) {
  data[sessionId] ??= { applications: [], rounds: [] };
  return data[sessionId];
}

const fileStore: Store = {
  async listWorkspace(sessionId) {
    const data = await readFile();
    const bucketData = bucket(data, sessionId);
    return { applications: bucketData.applications, rounds: bucketData.rounds };
  },

  async createApplication(sessionId, input) {
    const data = await readFile();
    const bucketData = bucket(data, sessionId);
    const now = new Date().toISOString();
    const application: Application = {
      ...input,
      id: crypto.randomUUID(),
      created_at: now,
      updated_at: now,
    };
    bucketData.applications.push(application);
    await writeFile(data);
    return application;
  },

  async updateApplication(sessionId, id, patch) {
    const data = await readFile();
    const bucketData = bucket(data, sessionId);
    const index = bucketData.applications.findIndex((a) => a.id === id);
    if (index === -1) return null;
    const updated: Application = {
      ...bucketData.applications[index],
      ...patch,
      updated_at: new Date().toISOString(),
    };
    bucketData.applications[index] = updated;
    await writeFile(data);
    return updated;
  },

  async deleteApplication(sessionId, id) {
    const data = await readFile();
    const bucketData = bucket(data, sessionId);
    bucketData.applications = bucketData.applications.filter((a) => a.id !== id);
    bucketData.rounds = bucketData.rounds.filter((r) => r.application_id !== id);
    await writeFile(data);
  },

  async createRound(sessionId, input) {
    const data = await readFile();
    const bucketData = bucket(data, sessionId);
    const round: Round = { ...input, id: crypto.randomUUID() };
    bucketData.rounds.push(round);
    await writeFile(data);
    return round;
  },

  async updateRound(sessionId, id, patch) {
    const data = await readFile();
    const bucketData = bucket(data, sessionId);
    const index = bucketData.rounds.findIndex((r) => r.id === id);
    if (index === -1) return null;
    const updated: Round = { ...bucketData.rounds[index], ...patch };
    bucketData.rounds[index] = updated;
    await writeFile(data);
    return updated;
  },

  async deleteRound(sessionId, id) {
    const data = await readFile();
    const bucketData = bucket(data, sessionId);
    bucketData.rounds = bucketData.rounds.filter((r) => r.id !== id);
    await writeFile(data);
  },

  async seed(sessionId, applications, rounds) {
    const data = await readFile();
    const bucketData = bucket(data, sessionId);
    bucketData.applications.push(...applications);
    bucketData.rounds.push(...rounds);
    await writeFile(data);
  },

  async clear(sessionId) {
    const data = await readFile();
    data[sessionId] = { applications: [], rounds: [] };
    await writeFile(data);
  },
};

export function getStore(): Store {
  const hasSupabase =
    Boolean(process.env.SUPABASE_URL) && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  return hasSupabase ? supabaseStore : fileStore;
}

export function storeBackend(): "supabase" | "file" {
  return process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
    ? "supabase"
    : "file";
}
