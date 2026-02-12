const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8080;

// MIME types
const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
};

const server = http.createServer((req, res) => {
  // Log requests
  console.log(`${req.method} ${req.url}`);

  // Default to tracker.html for root (fully featured version with player tracker)
  let filePath = req.url === '/' ? '/tracker.html' : req.url;

  // Remove query strings and hash
  filePath = filePath.split('?')[0].split('#')[0];

  // Decode URL encoding (spaces as %20, etc.)
  filePath = decodeURIComponent(filePath);

  // Construct full file path
  const fullPath = path.join(__dirname, 'public', filePath);

  // Try to get the file
  fs.stat(fullPath, (err, stats) => {
    if (err || !stats.isFile()) {
      // If file doesn't exist and it's not a static file, serve index-v2.html (for React routing)
      if (!filePath.includes('.') || filePath.endsWith('.html')) {
        return serveFile(path.join(__dirname, 'public/index-v2.html'), res);
      }
      // Try alternative paths - root directory or public directory
      const rootPath = path.join(__dirname, filePath);
      return fs.stat(rootPath, (err2, stats2) => {
        if (!err2 && stats2.isFile()) {
          return serveFile(rootPath, res);
        }
        // Not found anywhere
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end('<h1>404 - File Not Found: ' + filePath + '</h1>');
      });
    }
    serveFile(fullPath, res);
  });

  function serveFile(file, response) {
    fs.readFile(file, (err, data) => {
      if (err) {
        response.writeHead(404, { 'Content-Type': 'text/html' });
        response.end('<h1>404 - File Not Found</h1>');
        return;
      }

      const ext = path.extname(file);
      const mimeType = mimeTypes[ext] || 'application/octet-stream';

      response.writeHead(200, {
        'Content-Type': mimeType,
        'Content-Length': data.length,
        'Cache-Control': 'no-cache'
      });
      response.end(data);
    });
  }
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log('Press Ctrl+C to stop the server');
});
