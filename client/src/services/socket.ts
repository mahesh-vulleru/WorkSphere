import { io, type Socket } from 'socket.io-client';
import { getStoredToken } from './api';

let socketInstance: Socket | null = null;

function getSocketServerUrl(): string {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  return apiUrl.replace(/\/api(\/v\d+)?\/?$/, '');
}

export function connectSocket(): Socket | null {
  const token = getStoredToken();
  if (!token) return null;

  if (socketInstance?.connected) {
    return socketInstance;
  }

  socketInstance = io(getSocketServerUrl(), {
    auth: { token },
    autoConnect: true,
    transports: ['websocket', 'polling'],
  });

  return socketInstance;
}

export function disconnectSocket(): void {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
}
