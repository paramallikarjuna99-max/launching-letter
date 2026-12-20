const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const allowed = new Set(['index.html', 'fireworks.js', 'confetti-overlay.js', 'curtain_intro_1080p.mp4', 'party-confetti.mp4', 'launch-music.wav', 'launch-music.mp3', 'royal-curtain.jpg', 'inspect.html']);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mp4': 'video/mp4', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg' };
http.createServer((req, res) => {
  const name = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html';
  if (!allowed.has(name) || !['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(404); res.end(); return;
  }
  const file = path.join(__dirname, name);
  fs.stat(file, (error, stat) => {
    if (error) { res.writeHead(404); res.end(); return; }
    const headers = { 'Content-Type': types[path.extname(name)], 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };
    let start = 0, end = stat.size - 1, status = 200;
    if (req.headers.range) {
      const match = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
      if (!match || Number(match[1]) >= stat.size) {
        res.writeHead(416, { 'Content-Range': 'bytes */' + stat.size }); res.end(); return;
      }
      start = Number(match[1]);
      end = match[2] ? Math.min(Number(match[2]), end) : end;
      if (end < start) { res.writeHead(416); res.end(); return; }
      status = 206;
      headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
    }
    headers['Content-Length'] = end - start + 1;
    res.writeHead(status, headers);
    if (req.method === 'HEAD') res.end();
    else fs.createReadStream(file, { start, end }).pipe(res);
  });
}).listen(4185, '127.0.0.1', () => console.log('Version 12 preview: http://127.0.0.1:4185/'));
