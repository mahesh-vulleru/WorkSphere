import type { Request, Response } from 'express';
import mongoose from 'mongoose';

export function getHealthStatus(_req: Request, res: Response): void {
  const dbStateMap: Record<number, string> = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  res.status(200).json({
    status: 'ok',
    service: 'worksphere-api',
    timestamp: new Date().toISOString(),
    database: dbStateMap[mongoose.connection.readyState] ?? 'unknown',
  });
}
