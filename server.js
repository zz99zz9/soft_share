const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = 999;
const DATA_FILE = path.join(__dirname, 'data.json');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const PUBLIC_DIR = path.join(__dirname, 'public');
const AUTH_SECRET = crypto.createHash('sha256').update('Gavin:123456').digest('hex');

// Ensure uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Auth helper
function checkAuth(cookie) {
  if (!cookie) return false;
  const match = cookie.match(/auth=([^;]+)/);
  return match && match[1] === AUTH_SECRET;
}

// Helper: read/write data.json
function readData() {
  if (!fs.existsSync(DATA_FILE)) return { software: [] };
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// MIME types for downloads
const mimeTypes = {
  '.exe': 'application/x-msdownload',
  '.zip': 'application/zip',
  '.rar': 'application/x-rar-compressed',
  '.7z': 'application/x-7z-compressed',
  '.msi': 'application/x-msi',
  '.dmg': 'application/x-apple-diskimage',
  '.pkg': 'application/x-newton-compatible-pkg',
  '.deb': 'application/x-debian-package',
  '.rpm': 'application/x-rpm',
  '.tar': 'application/x-tar',
  '.gz': 'application/gzip',
  '.js': 'application/javascript',
  '.ts': 'text/typescript',
  '.py': 'text/x-python',
  '.java': 'text/x-java',
  '.cpp': 'text/x-c++src',
  '.c': 'text/x-csrc',
  '.h': 'text/x-chdr',
  '.cs': 'text/x-csharp',
  '.go': 'text/x-go',
  '.rs': 'text/x-rustsrc',
  '.rb': 'text/x-ruby',
  '.php': 'text/x-php',
  '.html': 'text/html',
  '.css': 'text/css',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xls': 'application/vnd.ms-excel',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.ppt': 'application/vnd.ms-powerpoint',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.avi': 'video/x-msvideo',
  '.mkv': 'video/x-matroska',
  '.txt': 'text/plain',
  '.md': 'text/markdown',
  '.log': 'text/plain',
};

function getMimeType(filename) {
  const ext = path.extname(filename).toLowerCase();
  return mimeTypes[ext] || 'application/octet-stream';
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = url.pathname;

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Serve static files
  if (pathname === '/' || pathname === '/index.html') {
    const filePath = path.join(PUBLIC_DIR, 'index.html');
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(data);
    });
    return;
  }

  // API: List all software
  if (pathname === '/api/software' && req.method === 'GET') {
    const data = readData();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data.software));
    return;
  }

  // API: Login
  if (pathname === '/api/login' && req.method === 'POST') {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => {
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf-8'));
        if (body.username === 'Gavin' && body.password === '123456') {
          res.writeHead(200, {
            'Content-Type': 'application/json',
            'Set-Cookie': `auth=${AUTH_SECRET}; Path=/; HttpOnly`
          });
          res.end(JSON.stringify({ success: true }));
        } else {
          res.writeHead(401, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid credentials' }));
        }
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid request' }));
      }
    });
    return;
  }

  // API: Logout
  if (pathname === '/api/logout' && req.method === 'POST') {
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Set-Cookie': `auth=; Path=/; HttpOnly; Max-Age=0`
    });
    res.end(JSON.stringify({ success: true }));
    return;
  }

  // API: Check auth status
  if (pathname === '/api/auth/check' && req.method === 'GET') {
    const isAuth = checkAuth(req.headers.cookie);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ authenticated: isAuth }));
    return;
  }

  // Auth check helper
  const isAuth = checkAuth(req.headers.cookie);

  // API: Upload software (requires auth)
  if (pathname === '/api/upload' && req.method === 'POST') {
    if (!isAuth) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => {
      try {
        const body = Buffer.concat(chunks);
        const contentType = req.headers['content-type'] || '';
        const boundaryMatch = contentType.match(/boundary=(.+)/);
        if (!boundaryMatch) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'No boundary' }));
          return;
        }
        const boundaryStr = boundaryMatch[1];
        const boundary = Buffer.from('--' + boundaryStr);

        const fields = {};
        let fileData = null;

        // Split by boundary at Buffer level
        let pos = 0;
        while (pos < body.length) {
          const boundaryIdx = body.indexOf(boundary, pos);
          if (boundaryIdx === -1) break;

          // Content is between pos and boundaryIdx
          let contentStart = pos;
          // Skip \r\n after boundary
          let contentEnd = boundaryIdx - 2;

          while (contentEnd > contentStart && body[contentEnd] === 0x0A) contentEnd--;
          while (contentEnd > contentStart && body[contentEnd] === 0x0D) contentEnd--;

          if (contentEnd > contentStart) {
            const partData = body.slice(contentStart, contentEnd + 1);

            // Find \r\n\r\n separator
            const sep = Buffer.from('\r\n\r\n');
            const sepIdx = partData.indexOf(sep);
            if (sepIdx !== -1) {
              const headerBuf = partData.slice(0, sepIdx);
              const headerStr = headerBuf.toString('utf-8');
              const content = partData.slice(sepIdx + 4);

              const nameM = headerStr.match(/name="([^"]+)"/);
              const filenameM = headerStr.match(/filename="([^"]+)"/);

              if (nameM) {
                if (filenameM) {
                  // File: remove trailing \r\n
                  let fileContent = content;
                  while (fileContent.length > 0 && (fileContent[fileContent.length - 1] === 0x0D || fileContent[fileContent.length - 1] === 0x0A)) {
                    fileContent = fileContent.slice(0, -1);
                  }
                  fileData = { filename: filenameM[1], data: fileContent };
                } else {
                  // Text field: decode as UTF-8 and trim trailing line breaks
                  const text = content.toString('utf-8').replace(/\r?\n$/, '');
                  fields[nameM[1]] = text;
                }
              }
            }
          }

          // Check for end boundary
          if (body.slice(boundaryIdx, boundaryIdx + boundary.length + 2).toString() === boundary.toString() + '--') {
            break;
          }
          pos = boundaryIdx + boundary.length;
        }

        if (!fileData || !fields.name) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Missing file or name' }));
          return;
        }

        const id = crypto.randomUUID();
        const ext = path.extname(fileData.filename);
        const storedFilename = `${id}${ext}`;
        const filepath = path.join(UPLOADS_DIR, storedFilename);

        fs.writeFileSync(filepath, fileData.data);

        const stats = fs.statSync(filepath);
        const software = {
          id,
          name: fields.name,
          description: fields.description || '',
          filename: fileData.filename,
          filepath: storedFilename,
          size: stats.size,
          uploadDate: new Date().toISOString(),
          downloadCount: 0
        };

        const data = readData();
        data.software.unshift(software);
        writeData(data);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(software));
      } catch (err) {
        console.error('Upload error:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // API: Download software
  if (pathname.startsWith('/api/download/') && req.method === 'GET') {
    const id = pathname.split('/')[3];
    const data = readData();
    const software = data.software.find(s => s.id === id);

    if (!software) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Not found' }));
      return;
    }

    const filepath = path.join(UPLOADS_DIR, software.filepath);
    if (!fs.existsSync(filepath)) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'File not found on disk' }));
      return;
    }

    // Increment download count
    software.downloadCount = (software.downloadCount || 0) + 1;
    writeData(data);

    res.writeHead(200, {
      'Content-Type': getMimeType(software.filename),
      'Content-Disposition': `attachment; filename="${software.filename}"`
    });
    fs.createReadStream(filepath).pipe(res);
    return;
  }

  // API: Delete software (requires auth)
  if (pathname.startsWith('/api/software/') && req.method === 'DELETE') {
    if (!isAuth) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }
    const id = pathname.split('/')[3];
    const data = readData();
    const index = data.software.findIndex(s => s.id === id);

    if (index === -1) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Not found' }));
      return;
    }

    const software = data.software[index];
    const filepath = path.join(UPLOADS_DIR, software.filepath);

    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
    }

    data.software.splice(index, 1);
    writeData(data);

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true }));
    return;
  }

  // 404
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

server.listen(PORT, () => {
  console.log(`Software Share running on http://localhost:${PORT}`);
});
