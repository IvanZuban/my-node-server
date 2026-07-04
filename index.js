const http = require('http');
const url = require('url');
const db = require('./db');

const PORT = 3000;

function sendJSON(res, statusCode, data) {
    res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const query = parsedUrl.query;
    const method = req.method;

    if (pathname === '/' && method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h1>Привет, Октагон!</h1>');
        return;
    }

    if (pathname === '/static' && method === 'GET') {
        sendJSON(res, 200, { header: 'Hello', body: 'Octagon NodeJS Test' });
        return;
    }

    if (pathname === '/dynamic' && method === 'GET') {
        const { a, b, c } = query;
        if (a === undefined || b === undefined || c === undefined) {
            sendJSON(res, 200, { header: 'Error' });
            return;
        }
        const numA = parseFloat(a);
        const numB = parseFloat(b);
        const numC = parseFloat(c);
        if (isNaN(numA) || isNaN(numB) || isNaN(numC)) {
            sendJSON(res, 200, { header: 'Error' });
            return;
        }
        const result = (numA * numB * numC) / 3;
        sendJSON(res, 200, { header: 'Calculated', body: String(result) });
        return;
    }

    if (pathname === '/getAllItems' && method === 'GET') {
        try {
            const [rows] = await db.query('SELECT * FROM Items');
            sendJSON(res, 200, rows);
        } catch (err) {
            console.error(err);
            sendJSON(res, 500, { error: 'Database error' });
        }
        return;
    }

    if (pathname === '/addItem' && method === 'POST') {
        const { name, desc } = query;
        if (!name || !desc || name.trim() === '' || desc.trim() === '') {
            sendJSON(res, 200, null);
            return;
        }
        try {
            const [result] = await db.query(
                'INSERT INTO Items (name, `desc`) VALUES (?, ?)',
                [name.trim(), desc.trim()]
            );
            const [newItem] = await db.query('SELECT * FROM Items WHERE id = ?', [result.insertId]);
            sendJSON(res, 200, newItem[0]);
        } catch (err) {
            console.error(err);
            sendJSON(res, 500, null);
        }
        return;
    }

    if (pathname === '/deleteItem' && method === 'POST') {
        const { id } = query;
        const itemId = parseInt(id);
        if (isNaN(itemId) || itemId <= 0) {
            sendJSON(res, 200, null);
            return;
        }
        try {
            const [existing] = await db.query('SELECT * FROM Items WHERE id = ?', [itemId]);
            if (existing.length === 0) {
                sendJSON(res, 200, {});
                return;
            }
            await db.query('DELETE FROM Items WHERE id = ?', [itemId]);
            sendJSON(res, 200, {});
        } catch (err) {
            console.error(err);
            sendJSON(res, 500, null);
        }
        return;
    }

    if (pathname === '/updateItem' && method === 'POST') {
        const { id, name, desc } = query;
        const itemId = parseInt(id);
        if (isNaN(itemId) || itemId <= 0 || !name || !desc || name.trim() === '' || desc.trim() === '') {
            sendJSON(res, 200, null);
            return;
        }
        try {
            const [existing] = await db.query('SELECT * FROM Items WHERE id = ?', [itemId]);
            if (existing.length === 0) {
                sendJSON(res, 200, {});
                return;
            }
            await db.query(
                'UPDATE Items SET name = ?, `desc` = ? WHERE id = ?',
                [name.trim(), desc.trim(), itemId]
            );
            const [updated] = await db.query('SELECT * FROM Items WHERE id = ?', [itemId]);
            sendJSON(res, 200, updated[0]);
        } catch (err) {
            console.error(err);
            sendJSON(res, 500, null);
        }
        return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 Not Found');
});

server.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});