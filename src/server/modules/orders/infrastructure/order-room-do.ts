export class OrderRoomDO {
  private readonly sessions = new Set<WebSocket>();

  constructor(private readonly state: DurableObjectState) {}

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.endsWith('/notify-paid') && request.method === 'POST') {
      const payload = await request.text();
      for (const ws of this.sessions) {
        try {
          ws.send(payload);
        } catch {
          this.sessions.delete(ws);
        }
      }
      await this.state.storage.put('status', 'paid');
      return new Response(JSON.stringify({ delivered: this.sessions.size }), {
        headers: { 'content-type': 'application/json' },
      });
    }

    if (request.headers.get('Upgrade') === 'websocket') {
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair) as [WebSocket, WebSocket];
      server.accept();
      this.sessions.add(server);
      server.addEventListener('close', () => {
        this.sessions.delete(server);
      });
      return new Response(null, { status: 101, webSocket: client });
    }

    const status = (await this.state.storage.get<string>('status')) ?? 'pending';
    return new Response(JSON.stringify({ status }), {
      headers: { 'content-type': 'application/json' },
    });
  }
}
