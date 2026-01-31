import type { FastifyInstance } from 'fastify';
import { createSpan, updateSpan, getSpanById, getTraceWithSpans } from '../db';
import type { CreateSpanInput, UpdateSpanInput } from '../types';

export async function spansRoutes(fastify: FastifyInstance) {
  // Create span
  fastify.post<{ Body: CreateSpanInput }>('/api/spans', async (request, reply) => {
    const { trace_id, parent_span_id, name, type = 'custom', input = {}, model } = request.body;

    if (!trace_id || !name) {
      return reply.status(400).send({ error: 'trace_id and name are required' });
    }

    // Verify trace exists
    const trace = getTraceWithSpans(trace_id);
    if (!trace) {
      return reply.status(404).send({ error: 'Trace not found' });
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const span = createSpan.get(
      id,
      trace_id,
      parent_span_id || null,
      name,
      type,
      JSON.stringify(input),
      model || null,
      'running',
      now
    );

    return reply.status(201).send({
      ...span,
      input: JSON.parse(span!.input as unknown as string),
      output: JSON.parse(span!.output as unknown as string),
    });
  });

  // Get span
  fastify.get<{ Params: { id: string } }>('/api/spans/:id', async (request, reply) => {
    const span = getSpanById.get(request.params.id);

    if (!span) {
      return reply.status(404).send({ error: 'Span not found' });
    }

    return reply.send({
      ...span,
      input: JSON.parse(span.input as unknown as string),
      output: JSON.parse(span.output as unknown as string),
    });
  });

  // Update span
  fastify.patch<{ Params: { id: string }; Body: UpdateSpanInput }>('/api/spans/:id', async (request, reply) => {
    const existing = getSpanById.get(request.params.id);

    if (!existing) {
      return reply.status(404).send({ error: 'Span not found' });
    }

    const { output, status, tokens_input, tokens_output, latency_ms } = request.body;

    const updatedOutput = output !== undefined ? output : JSON.parse(existing.output as unknown as string);
    const updatedStatus = status || existing.status;
    const updatedTokensInput = tokens_input !== undefined ? tokens_input : existing.tokens_input;
    const updatedTokensOutput = tokens_output !== undefined ? tokens_output : existing.tokens_output;
    const updatedLatencyMs = latency_ms !== undefined ? latency_ms : existing.latency_ms;
    const endedAt = (status === 'success' || status === 'error') ? new Date().toISOString() : existing.ended_at;

    const span = updateSpan.get(
      JSON.stringify(updatedOutput),
      updatedStatus,
      updatedTokensInput,
      updatedTokensOutput,
      updatedLatencyMs,
      endedAt,
      request.params.id
    );

    return reply.send({
      ...span,
      input: JSON.parse(span!.input as unknown as string),
      output: JSON.parse(span!.output as unknown as string),
    });
  });
}
