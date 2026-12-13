import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const types = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml' };
const port = Number(process.argv[process.argv.indexOf('--port') + 1]) || Number(process.env.PORT) || 5173;
const server = createServer(async (request, response) => {
  const name = request.url.split('?')[0].slice(1) || 'index.html';
  if (/^(?:index\.html|src\/[a-z-]+\.(?:js|css|svg))$/.test(name)) {
    try {
      const body = await readFile(new URL(name, import.meta.url));
      response.writeHead(200, { 'Content-Type': types[name.split('.').pop()], 'Cache-Control': 'no-store' });
      return response.end(body);
    } catch {
      /* Fall through to the same missing-file response. */
    }
  }
  response.writeHead(404).end('Not found');
});
server.listen(port, '127.0.0.1', () => console.log(`Willow Bay at http://127.0.0.1:${port}`));
