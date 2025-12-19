// Simple test server to verify port 8000 works
const http = require('http');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(`
    <!DOCTYPE html>
    <html>
      <head><title>Test Server</title></head>
      <body style="font-family: monospace; padding: 2rem; background: #1a1a1a; color: #fff;">
        <h1>✅ Server is Working!</h1>
        <p>If you can see this, port 8000 is accessible.</p>
        <p>Now try running: <code>npm run dev</code></p>
      </body>
    </html>
  `);
});

server.listen(8000, '127.0.0.1', () => {
  console.log('✅ Test server running on http://127.0.0.1:8000');
  console.log('Open this URL in your browser to test');
  console.log('Press Ctrl+C to stop');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error('❌ Port 8000 is already in use!');
    console.error('Run: lsof -ti:8000 | xargs kill -9');
  } else {
    console.error('❌ Server error:', err);
  }
  process.exit(1);
});

