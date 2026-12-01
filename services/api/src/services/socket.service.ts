import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HttpServer } from 'node:http';
import { AuthService } from './auth.service.js';

export class SocketService {
  private static io: SocketIOServer | null = null;

  public static initialize(httpServer: HttpServer, corsOrigins: string[]): SocketIOServer {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: corsOrigins,
        credentials: true,
      },
    });

    this.io.use((socket: Socket, next) => {
      const token = socket.handshake.auth.token || socket.handshake.headers['authorization']?.replace(/^Bearer\s+/i, '');
      if (!token) {
        return next(new Error('Authentication token required'));
      }
      try {
        const decoded = AuthService.verifyAccessToken(token);
        (socket as any).user = decoded;
        next();
      } catch (err: any) {
        next(new Error('Invalid token'));
      }
    });

    this.io.on('connection', (socket: Socket) => {
      const user = (socket as any).user;
      if (user && user.sub) {
        const room = `user_${user.sub}`;
        socket.join(room);
        console.log(`[Socket.IO] Client connected: ${user.email} (Joined ${room})`);
      }

      socket.on('disconnect', () => {
        // Disconnected
      });
    });

    return this.io;
  }

  public static getIO(): SocketIOServer | null {
    return this.io;
  }

  public static notifyUser(userId: string, event: string, data: any): void {
    if (this.io) {
      this.io.to(`user_${userId}`).emit(event, data);
    }
  }

  public static notifyAllAdmins(event: string, data: any): void {
    if (this.io) {
      this.io.emit(event, data);
    }
  }
}
