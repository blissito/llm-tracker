// Types for the LLM observability tracker

export type SpanType = 'llm' | 'tool' | 'retrieval' | 'custom';
export type SpanStatus = 'running' | 'success' | 'error';

export interface Trace {
  id: string;
  name: string;
  input: unknown;
  output: unknown;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Span {
  id: string;
  trace_id: string;
  parent_span_id: string | null;
  name: string;
  type: SpanType;
  input: unknown;
  output: unknown;
  model: string | null;
  tokens_input: number | null;
  tokens_output: number | null;
  latency_ms: number | null;
  status: SpanStatus;
  created_at: string;
  ended_at: string | null;
}

export interface CreateTraceInput {
  name: string;
  input?: unknown;
  output?: unknown;
  metadata?: Record<string, unknown>;
}

export interface UpdateTraceInput {
  output?: unknown;
  metadata?: Record<string, unknown>;
}

export interface CreateSpanInput {
  trace_id: string;
  parent_span_id?: string;
  name: string;
  type?: SpanType;
  input?: unknown;
  model?: string;
}

export interface UpdateSpanInput {
  output?: unknown;
  status?: SpanStatus;
  tokens_input?: number;
  tokens_output?: number;
  latency_ms?: number;
}

export interface TraceWithSpans extends Trace {
  spans: Span[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
