// Secret-link gateway for Playwright MCP.
// Only requests to /<ACCESS_TOKEN>/mcp are forwarded; everything else gets 404.
const http = require('http');
const { spawn } = require('child_process');

const PORT = Number(process.env.PORT || 10000);
const MCP_PORT = 8931;
const TOKEN = process.env.ACCESS_TOKEN;

if (!TOKEN || TOKEN.length < 24) {
  console.error('ACCESS_TOKEN env var missing or shorter than 24 characters. Refusing to start.');
  process.exit(1);
}

const mcp = spawn('node', [
  require('path').join(__dirname, 'node_modules/@playwright/mcp/cli.js'),
  '--port', String(MCP_PORT),
  '--host', '127.0.0.1',
  '--headless',
  '--browser', 'chromium',
  '--isolated',
  '--no-sandbox',
  '--idle-timeout', '600000',
], { stdio: 'inherit' });
mcp.on('exit', code => { console.error('Playwright MCP exited', code); process.exit(code || 1); });

const prefix = '/' + TOKEN;

http.createServer((req, res) => {
  if (req.url === '/healthz') { res.writeHead(200); return res.end('ok'); }
  if (!req.url.startsWith(prefix + '/') ) { res.writeHead(404); return res.end(); }

  const headers = { ...req.headers, host: `127.0.0.1:${MCP_PORT}` };
  delete headers.origin;
  const upstream = http.request({
    host: '127.0.0.1', port: MCP_PORT, method: req.method,
    path: req.url.slice(prefix.length), headers,
  }, up => {
    res.writeHead(up.statusCode, up.headers);
    up.pipe(res);
  });
  upstream.on('error', err => {
    if (!res.headersSent) res.writeHead(502);
    res.end('upstream error: ' + err.message);
  });
  req.pipe(upstream);
  res.on('close', () => upstream.destroy());
}).listen(PORT, '0.0.0.0', () => console.log(`Gateway listening on :${PORT}`));
