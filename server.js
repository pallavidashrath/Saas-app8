const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 8080;
const PUBLIC_DIR = __dirname;

// MIME types
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  // Parse the URL
  const parsedUrl = url.parse(req.url, true);
  let pathname = parsedUrl.pathname;

  // Log request
  console.log(`📥 ${req.method} ${pathname}`);

  // Remove query strings
  let filePath = path.join(PUBLIC_DIR, pathname);
  
  // If it's a route path (like /jt/07-test), and it's not a file, serve app.html
  const isRouterPath = pathname.startsWith('/jt/') || 
                       pathname.startsWith('/dashboard') || 
                       pathname.startsWith('/saved') || 
                       pathname.startsWith('/digest') || 
                       pathname.startsWith('/settings') || 
                       pathname.startsWith('/proof');
  
  // Default to app.html for root
  if (pathname === '/' || pathname === '') {
    filePath = path.join(PUBLIC_DIR, 'app.html');
  } else if (isRouterPath && !pathname.includes('.')) {
    // If it's a route without file extension, serve app.html
    filePath = path.join(PUBLIC_DIR, 'app.html');
  }

  // Read the file
  fs.readFile(filePath, (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') {
        // Try to serve app.html for missing files (SPA fallback)
        try {
          const spaFallback = path.join(PUBLIC_DIR, 'app.html');
          fs.readFile(spaFallback, (spaErr, spaData) => {
            if (spaErr) {
              console.log(`❌ 404 Not Found: ${pathname}`);
              res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
              res.end('<h1>404 - Not Found</h1><p>File not found: ' + pathname + '</p>');
              return;
            }
            console.log(`✅ 200 SPA Fallback: ${pathname} (serving app.html)`);
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(spaData);
          });
        } catch (e) {
          console.log(`❌ 500 Server Error`);
          res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end('<h1>500 - Server Error</h1>');
        }
        return;
      }
      console.log(`❌ 500 Server Error`);
      res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<h1>500 - Server Error</h1>');
      return;
    }

    // Get MIME type
    const ext = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[ext] || 'application/octet-stream';

    // Set cache headers for static files
    const cacheControl = ext === '.html' ? 'no-cache' : 'public, max-age=3600';
    
    console.log(`✅ 200 ${ext.toUpperCase()}: ${pathname}`);
    
    res.writeHead(200, { 
      'Content-Type': contentType,
      'Cache-Control': cacheControl,
      'Access-Control-Allow-Origin': '*'
    });
    res.end(data);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`\n✅ Server running at http://localhost:${PORT}`);
  console.log(`📂 Serving from: ${PUBLIC_DIR}`);
  console.log(`🌐 Access: http://localhost:${PORT}/app.html`);
  console.log(`🧪 Test route: http://localhost:${PORT}/jt/07-test`);
  console.log(`🚀 Ship route: http://localhost:${PORT}/jt/08-ship`);
  console.log(`\nServer ready. Requests will be logged below:\n`);
});
