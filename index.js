const http = require('http');
const url = require('url');

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.query;

  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (pathname === '/static' && req.method === 'GET') {
    res.statusCode = 200;
    res.end(JSON.stringify({
      header: 'Hello',
      body: 'Octagon NodeJS Test'
    }));
    return;
  }

  if (pathname === '/dynamic' && req.method === 'GET') {
    const { a, b, c } = query;

    if (a === undefined || b === undefined || c === undefined) {
      res.statusCode = 200;
      res.end(JSON.stringify({ header: 'Error' }));
      return;
    }

    const numA = parseFloat(a);
    const numB = parseFloat(b);
    const numC = parseFloat(c);

    if (isNaN(numA) || isNaN(numB) || isNaN(numC)) {
      res.statusCode = 200;
      res.end(JSON.stringify({ header: 'Error' }));
      return;
    }

    const result = (numA * numB * numC) / 3;
    res.statusCode = 200;
    res.end(JSON.stringify({
      header: 'Calculated',
      body: String(result)
    }));
    return;
  }

  if (pathname === '/' && req.method === 'GET') {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.statusCode = 200;
    res.end('<h1>Привет, Октагон!</h1>');
    return;
  }

  res.statusCode = 404;
  res.end(JSON.stringify({ error: 'Not Found' }));
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});