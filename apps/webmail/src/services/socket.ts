import { io, Socket } from 'socket.io-client';
import { useMailStore } from '../store/mailStore';

class SocketClient {
  private socket: Socket | null = null;

  public connect(token: string) {
    if (this.socket && this.socket.connected) return;

    const host = window.location.hostname === 'localhost' ? 'http://localhost:4000' : window.location.origin;

    this.socket = io(host, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('[Socket.IO] Connected to SwordNex Real-time Server');
      useMailStore.getState().setSocketConnected(true);
    });

    this.socket.on('disconnect', () => {
      console.log('[Socket.IO] Disconnected from server');
      useMailStore.getState().setSocketConnected(false);
    });

    this.socket.on('new_mail', (message: any) => {
      console.log('[Socket.IO] Live new email received:', message.subject);
      useMailStore.getState().addMessage(message);
    });

    this.socket.on('mail_read', (data: { messageId: string }) => {
      useMailStore.getState().markAsRead(data.messageId, true);
    });
  }

  public disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      useMailStore.getState().setSocketConnected(false);
    }
  }
}

export const socketService = new SocketClient();
