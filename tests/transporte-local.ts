import { IncomingMessage, ServerResponse } from 'node:http'
import { Socket } from 'node:net'
import type { Express } from '../../servicio-worktree/node_modules/@types/express'

// Ejecuta Express sin sockets de red. Verifica rutas y cliente, no conectividad real.
export function transporteLocal(app: Express): typeof fetch {
  return (async (input: string | URL | Request, options: RequestInit = {}) => {
    const url = new URL(String(input));
    const req = new IncomingMessage(new Socket());
    Object.defineProperty(req.socket, 'remoteAddress', {value:'127.0.0.1'});
    req.method = options.method || 'GET';
    req.url = url.pathname + url.search;
    req.headers = Object.fromEntries(new Headers(options.headers).entries());
    const body = typeof options.body === 'string' ? options.body : '';
    if (body) req.headers['content-length'] = String(Buffer.byteLength(body));
    const res = new ServerResponse(req);
    return new Promise<Response>((resolve, reject) => {
      const chunks: Buffer[] = [];
      const timer = setTimeout(() => reject(new Error('Express no respondió')), 5000);
      res.write = ((chunk: any) => {chunks.push(Buffer.from(chunk)); return true}) as any;
      res.end = ((chunk?: any) => {
        if (chunk) chunks.push(Buffer.from(chunk));
        clearTimeout(timer);
        const headers = new Headers();
        for (const [key,value] of Object.entries(res.getHeaders())) if (value !== undefined) headers.set(key,String(value));
        resolve(new Response(Buffer.concat(chunks).toString(), {status:res.statusCode,headers}));
        return res;
      }) as any;
      app(req,res);
      req.push(body || null);
      if (body) req.push(null);
    });
  }) as typeof fetch;
}
