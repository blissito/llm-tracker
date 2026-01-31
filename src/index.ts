import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import path from 'path';
import { tracesRoutes } from './routes/traces';
import { spansRoutes } from './routes/spans';

const fastify = Fastify({
  logger: true,
});

// Serve static files
fastify.register(fastifyStatic, {
  root: path.join(import.meta.dir, '..', 'public'),
  prefix: '/',
});

// Register routes
fastify.register(tracesRoutes);
fastify.register(spansRoutes);

// Health check
fastify.get('/health', async () => ({ status: 'ok' }));

// Start server
const start = async () => {
  try {
    await fastify.listen({ port: 3000, host: '0.0.0.0' });
    console.log('🚀 Server running at http://localhost:3000');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
