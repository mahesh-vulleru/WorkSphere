import type { Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';
import { env } from './env';
import { verifyJwt, type JwtPayload } from '../utils/jwt.util';

let ioInstance: Server | null = null;

export function initSocket(httpServer: HttpServer): Server {
  const io = new Server(httpServer, {
    cors: {
      origin: env.clientUrl,
      credentials: true,
    },
  });

  // Authenticate socket handshakes using the same HS256 JWT as REST APIs.
  io.use((socket, next) => {
    const token =
      typeof socket.handshake.auth?.token === 'string'
        ? socket.handshake.auth.token
        : undefined;

    if (!token) {
      next(new Error('Authentication token required for Socket.io connection.'));
      return;
    }

    try {
      const payload = verifyJwt(token);
      socket.data.user = payload;
      next();
    } catch {
      next(new Error('Invalid or expired authentication token.'));
    }
  });

  io.on('connection', (socket) => {
    const user = socket.data.user as JwtPayload;
    socket.join(`user:${user.sub}`);
    socket.join(`role:${user.role}`);
    console.log(`[socket] Connected: ${user.email} (${user.role})`);

    socket.on('disconnect', () => {
      console.log(`[socket] Disconnected: ${user.email}`);
    });
  });

  ioInstance = io;
  return io;
}

export function getIO(): Server {
  if (!ioInstance) {
    throw new Error('Socket.io has not been initialized yet.');
  }
  return ioInstance;
}
