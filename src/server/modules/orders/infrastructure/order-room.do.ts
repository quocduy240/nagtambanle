export class OrderRoomDO {
  constructor(private readonly state: DurableObjectState) {}

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.endsWith('/notify-paid') && request.method === 'POST') {
      const payloadText = await request.text();
      await this.state.storage.put('status', 'paid');
      await this.state.storage.put('paidPayload', payloadText);

      const sockets = this.state.getWebSockets();
      let delivered = 0;
      for (const ws of sockets) {
        try {
          ws.send(payloadText);
          ws.close(1000, 'ORDER_PAID');
          delivered += 1;
        } catch {
          // Socket already closed
        }
      }

      return new Response(JSON.stringify({ ok: true, delivered }), {
        headers: { 'content-type': 'application/json' },
      });
    }

    if (url.pathname.endsWith('/ws') && request.headers.get('Upgrade') === 'websocket') {
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair) as [WebSocket, WebSocket];
      this.state.acceptWebSocket(server);

      const currentStatus = await this.state.storage.get<string>('status');
      if (currentStatus === 'paid') {
        const cachedPayload = await this.state.storage.get<string>('paidPayload');
        if (cachedPayload) {
          server.send(cachedPayload);
        }
      }

      return new Response(null, { status: 101, webSocket: client });
    }

    const status = (await this.state.storage.get<string>('status')) ?? 'pending';
    return new Response(JSON.stringify({ status }), {
      headers: { 'content-type': 'application/json' },
    });
  }

  async webSocketMessage(_ws: WebSocket, _message: string | ArrayBuffer): Promise<void> {
    // Heartbeat / client ping acknowledged silently
  }

  async webSocketClose(ws: WebSocket, code: number, reason: string): Promise<void> {
    ws.close(code, reason);
  }
}
