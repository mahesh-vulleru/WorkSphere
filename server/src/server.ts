import http from 'node:http';
import app from './app';
import { connectDatabase } from './config/db';
import { env } from './config/env';
import { initSocket } from './config/socket';

async function bootstrap(): Promise<void> {
  await connectDatabase();

  const httpServer = http.createServer(app);
  initSocket(httpServer);

  httpServer.listen(env.port, () => {
    console.log(`[server] WorkSphere API + Socket.io running on http://localhost:${env.port} (${env.nodeEnv})`);
  });
}

void bootstrap();
