import http from 'node:http';
import app from './app';
import { connectDatabase } from './config/db';
import { env } from './config/env';
import { initSocket } from './config/socket';

async function bootstrap(): Promise<void> {
  const httpServer = http.createServer(app);
  initSocket(httpServer);

  httpServer.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`[server] Port ${env.port} is already in use.`);
    } else {
      console.error('[server] Startup error:', error.message);
    }
    process.exit(1);
  });

  httpServer.listen(env.port, () => {
    console.log(
      `[server] WorkSphere API + Socket.io running on http://localhost:${env.port} (${env.nodeEnv})`
    );
  });

  void connectDatabase();
}

bootstrap().catch((error: Error) => {
  console.error('[server] Fatal bootstrap error:', error.message);
  process.exit(1);
});
