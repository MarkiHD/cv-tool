// Kleiner lokaler Server fuer cv-tool. Keine Abhaengigkeiten, nur Node.
// Start: node server.js  ->  http://127.0.0.1:4321
// Liefert die Dateien aus diesem Ordner aus und speichert den Stand per PUT in lebenslauf.json.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 4321;
const DATA_FILE = path.join(ROOT, 'lebenslauf.json');
const BACKUP_FILE = path.join(ROOT, 'lebenslauf.backup.json');
const MAX_BODY = 20 * 1024 * 1024;

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml'
};

function send(res, code, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

function saveData(req, res) {
  let size = 0;
  const chunks = [];
  req.on('data', c => {
    size += c.length;
    if (size > MAX_BODY) { send(res, 413, 'Zu gross'); req.destroy(); return; }
    chunks.push(c);
  });
  req.on('end', () => {
    if (res.writableEnded) return;
    const text = Buffer.concat(chunks).toString('utf8');
    let data;
    try { data = JSON.parse(text); } catch { return send(res, 400, 'Kein gueltiges JSON'); }
    if (!data || !data.header || !Array.isArray(data.sections)) return send(res, 400, 'Unbekanntes Format');
    try {
      if (fs.existsSync(DATA_FILE)) fs.copyFileSync(DATA_FILE, BACKUP_FILE);
      const tmp = DATA_FILE + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
      fs.renameSync(tmp, DATA_FILE);
      send(res, 200, JSON.stringify({ ok: true, savedAt: new Date().toISOString() }), TYPES['.json']);
    } catch (e) {
      send(res, 500, 'Speichern fehlgeschlagen: ' + e.message);
    }
  });
}

http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (url === '/lebenslauf.json' && (req.method === 'PUT' || req.method === 'POST')) return saveData(req, res);
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Nicht erlaubt');

  const file = path.resolve(ROOT, '.' + (url === '/' ? '/index.html' : url));
  if (!file.startsWith(ROOT + path.sep)) return send(res, 403, 'Verboten');
  fs.readFile(file, (err, buf) => {
    if (err) return send(res, 404, 'Nicht gefunden');
    send(res, 200, buf, TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream');
  });
}).listen(PORT, '127.0.0.1', () => {
  console.log('cv-tool laeuft auf http://127.0.0.1:' + PORT);
});
