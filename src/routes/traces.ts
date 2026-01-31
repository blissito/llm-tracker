import type { FastifyInstance } from 'fastify';
import { createTrace, updateTrace, getTraceWithSpans, getPaginatedTraces } from '../db';
import type { CreateTraceInput, UpdateTraceInput } from '../types';

export async function tracesRoutes(fastify: FastifyInstance) {
  // Create trace
  fastify.post<{ Body: CreateTraceInput }>('/api/traces', async (request, reply) => {
    const { name, input = {}, output = {}, metadata = {} } = request.body;

    if (!name) {
      return reply.status(400).send({ error: 'name is required' });
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const trace = createTrace.get(
      id,
      name,
      JSON.stringify(input),
      JSON.stringify(output),
      JSON.stringify(metadata),
      now,
      now
    );

    return reply.status(201).send({
      ...trace,
      input: JSON.parse(trace!.input as unknown as string),
      output: JSON.parse(trace!.output as unknown as string),
      metadata: JSON.parse(trace!.metadata as unknown as string),
    });
  });

  // List traces (paginated)
  fastify.get<{ Querystring: { page?: string; limit?: string } }>('/api/traces', async (request, reply) => {
    const page = parseInt(request.query.page || '1', 10);
    const limit = parseInt(request.query.limit || '20', 10);

    const result = getPaginatedTraces(page, limit);
    return reply.send(result);
  });

  // Get trace with spans
  fastify.get<{ Params: { id: string } }>('/api/traces/:id', async (request, reply) => {
    const trace = getTraceWithSpans(request.params.id);

    if (!trace) {
      return reply.status(404).send({ error: 'Trace not found' });
    }

    return reply.send(trace);
  });

  // Update trace
  fastify.patch<{ Params: { id: string }; Body: UpdateTraceInput }>('/api/traces/:id', async (request, reply) => {
    const existing = getTraceWithSpans(request.params.id);

    if (!existing) {
      return reply.status(404).send({ error: 'Trace not found' });
    }

    const { output, metadata } = request.body;
    const now = new Date().toISOString();

    const updatedOutput = output !== undefined ? output : existing.output;
    const updatedMetadata = metadata !== undefined
      ? { ...existing.metadata, ...metadata }
      : existing.metadata;

    const trace = updateTrace.get(
      JSON.stringify(updatedOutput),
      JSON.stringify(updatedMetadata),
      now,
      request.params.id
    );

    return reply.send({
      ...trace,
      input: JSON.parse(trace!.input as unknown as string),
      output: JSON.parse(trace!.output as unknown as string),
      metadata: JSON.parse(trace!.metadata as unknown as string),
    });
  });
}
