import { getBackendUrl } from './api';

type EventCallback = (data: any) => void;
type ConnectionStatusCallback = (status: 'CONNECTED' | 'RECONNECTING' | 'DISCONNECTED') => void;

class WebSocketClient {
  private socket: WebSocket | null = null;
  private listeners: Map<string, Set<EventCallback>> = new Map();
  private statusListeners: Set<ConnectionStatusCallback> = new Set();
  private isIntentionalClose = false;
  private reconnectAttempts = 0;
  private reconnectTimer: any = null;

  private getWebSocketUrl(): string {
    const backendUrl = getBackendUrl();
    try {
      const url = new URL(backendUrl);
      const protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
      return `${protocol}//${url.host}/ws`;
    } catch {
      return 'ws://localhost:8000/ws';
    }
  }

  public connect() {
    if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.isIntentionalClose = false;
    const wsUrl = this.getWebSocketUrl();
    console.log(`[GCS WebSocket] Connecting to ${wsUrl}...`);
    this.notifyStatus('RECONNECTING');

    try {
      this.socket = new WebSocket(wsUrl);

      this.socket.onopen = () => {
        console.log('[GCS WebSocket] Connection established successfully.');
        this.reconnectAttempts = 0;
        this.notifyStatus('CONNECTED');
      };

      this.socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          const { event: eventType, data } = payload;
          if (eventType && this.listeners.has(eventType)) {
            this.listeners.get(eventType)?.forEach((cb) => cb(data));
          }
          // Catch-all listener
          if (this.listeners.has('*')) {
            this.listeners.get('*')?.forEach((cb) => cb(payload));
          }
        } catch (err) {
          console.error('[GCS WebSocket] Failed to parse message:', err);
        }
      };

      this.socket.onerror = (error) => {
        console.warn('[GCS WebSocket] Error detected:', error);
      };

      this.socket.onclose = () => {
        console.warn('[GCS WebSocket] Connection closed.');
        this.notifyStatus('DISCONNECTED');
        if (!this.isIntentionalClose) {
          this.scheduleReconnect();
        }
      };
    } catch (err) {
      console.error('[GCS WebSocket] Exception during connect:', err);
      this.notifyStatus('DISCONNECTED');
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(1.5, this.reconnectAttempts), 8000);
    console.log(`[GCS WebSocket] Scheduling reconnect in ${Math.round(delay)}ms (Attempt #${this.reconnectAttempts})...`);
    this.reconnectTimer = setTimeout(() => this.connect(), delay);
  }

  public disconnect() {
    this.isIntentionalClose = true;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    this.notifyStatus('DISCONNECTED');
  }

  public subscribe(eventType: string, callback: EventCallback): () => void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType)!.add(callback);

    // Return unsubscriber function
    return () => {
      this.listeners.get(eventType)?.delete(callback);
    };
  }

  public onConnectionStatusChange(callback: ConnectionStatusCallback): () => void {
    this.statusListeners.add(callback);
    return () => this.statusListeners.delete(callback);
  }

  private notifyStatus(status: 'CONNECTED' | 'RECONNECTING' | 'DISCONNECTED') {
    this.statusListeners.forEach((cb) => cb(status));
  }
}

export const wsClient = new WebSocketClient();
