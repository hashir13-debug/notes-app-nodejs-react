import { io } from 'socket.io-client';

const SOCKET_URL =
  (typeof process !== 'undefined' && process.env?.VITE_SOCKET_URL) ||
  'http://localhost:5001';

export function createNoteSocket(token) {
  return io(SOCKET_URL, {
    auth: { token },
    autoConnect: true,
    reconnectionAttempts: 5,
  });
}
