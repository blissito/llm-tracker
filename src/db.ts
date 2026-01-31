import { Database } from 'bun:sqlite';
import type { Trace, Span, TraceWithSpans, PaginatedResponse } from './types';

const DB_PATH = './tracker.db';

// Initialize database
const db = new Database(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS traces (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    input TEXT DEFAULT '{}',
    output TEXT DEFAULT '{}',
    metadata TEXT DEFAULT '{}',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS spans (
    id TEXT PRIMARY KEY,
    trace_id TEXT NOT NULL,
    parent_span_id TEXT,
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'custom',
    input TEXT DEFAULT '{}',
    output TEXT DEFAULT '{}',
    model TEXT,
    tokens_input INTEGER,
    tokens_output INTEGER,
    latency_ms INTEGER,
    status TEXT NOT NULL DEFAULT 'running',
    created_at TEXT NOT NULL,
    ended_at TEXT,
    FOREIGN KEY (trace_id) REFERENCES traces(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_spans_trace_id ON spans(trace_id);
  CREATE INDEX IF NOT EXISTS idx_traces_created_at ON traces(created_at DESC);
`);

// Trace queries
export const createTrace = db.prepare<Trace, [string, string, string, string, string, string, string]>(`
  INSERT INTO traces (id, name, input, output, metadata, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?)
  RETURNING *
`);

export const getTraceById = db.prepare<Trace, [string]>(`
  SELECT * FROM traces WHERE id = ?
`);

export const listTraces = db.prepare<Trace, [number, number]>(`
  SELECT * FROM traces ORDER BY created_at DESC LIMIT ? OFFSET ?
`);

export const countTraces = db.prepare<{ count: number }, []>(`
  SELECT COUNT(*) as count FROM traces
`);

export const updateTrace = db.prepare<Trace, [string, string, string, string]>(`
  UPDATE traces SET output = ?, metadata = ?, updated_at = ? WHERE id = ?
  RETURNING *
`);

// Span queries
export const createSpan = db.prepare<Span, [string, string, string | null, string, string, string, string | null, string, string]>(`
  INSERT INTO spans (id, trace_id, parent_span_id, name, type, input, model, status, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  RETURNING *
`);

export const getSpanById = db.prepare<Span, [string]>(`
  SELECT * FROM spans WHERE id = ?
`);

export const getSpansByTraceId = db.prepare<Span, [string]>(`
  SELECT * FROM spans WHERE trace_id = ? ORDER BY created_at ASC
`);

export const updateSpan = db.prepare<Span, [string, string, number | null, number | null, number | null, string | null, string]>(`
  UPDATE spans SET output = ?, status = ?, tokens_input = ?, tokens_output = ?, latency_ms = ?, ended_at = ?
  WHERE id = ?
  RETURNING *
`);

// Helper functions
function parseJsonFields<T extends Trace | Span>(row: T | null): T | null {
  if (!row) return null;

  const parsed = { ...row };
  if ('input' in parsed && typeof parsed.input === 'string') {
    parsed.input = JSON.parse(parsed.input);
  }
  if ('output' in parsed && typeof parsed.output === 'string') {
    parsed.output = JSON.parse(parsed.output);
  }
  if ('metadata' in parsed && typeof parsed.metadata === 'string') {
    (parsed as Trace).metadata = JSON.parse((parsed as Trace).metadata as unknown as string);
  }
  return parsed;
}

export function getTraceWithSpans(id: string): TraceWithSpans | null {
  const trace = parseJsonFields(getTraceById.get(id));
  if (!trace) return null;

  const spans = getSpansByTraceId.all(id).map(s => parseJsonFields(s)!);
  return { ...trace, spans };
}

export function getPaginatedTraces(page: number, limit: number): PaginatedResponse<Trace> {
  const offset = (page - 1) * limit;
  const data = listTraces.all(limit, offset).map(t => parseJsonFields(t)!);
  const { count: total } = countTraces.get()!;

  return { data, total, page, limit };
}

export { db };
