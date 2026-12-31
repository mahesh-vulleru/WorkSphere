import app from './app';
import { connectDatabase } from './config/db';
import { env } from './config/env';

async function bootstrap(): Promise<void> {
  await connectDatabase();

  app.listen(env.port, () => {
    console.log(`[server] WorkSphere API running on http://localhost:${env.port} (${env.nodeEnv})`);
  });
}

bootstrap();
