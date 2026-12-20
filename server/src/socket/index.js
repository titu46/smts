import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { prisma } from '../lib/prisma.js';

export function setupSocketIO(server) {
  const io = new Server(server, {
    cors: {
      origin: [config.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', async (socket) => {
    // Check if token was provided in handshake auth
    let user = null;
    try {
      const token = socket.handshake.auth?.token;
      if (token) {
        const decoded = jwt.verify(token, config.jwtSecret);
        user = await prisma.user.findUnique({ where: { id: decoded.userId } });
      }
    } catch (e) {
      // Allow unauthenticated connection or fallback
    }

    // Police portal join room
    socket.on('join-police', () => {
      socket.join('police-room');
    });

    socket.on('leave-police', () => {
      socket.leave('police-room');
    });

    socket.on('disconnect', () => {
      // Disconnected
    });
  });

  return io;
}
