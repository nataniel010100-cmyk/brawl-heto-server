const http = require('http');
const WebSocket = require('ws');
const port = process.env.PORT || 8080;

// Serwer HTTP wymagany przez Render do sprawdzania czy serwer żyje
const server = http.createServer((req, res) => {
    res.writeHead(200);
    res.end('Serwer Brawl Heto dziala!');
});

const wss = new WebSocket.Server({ server });

let czekajacyGracz = null;

wss.on('connection', (ws) => {
    console.log('Nowy gracz polaczyl sie z serwerem!');
    ws.przeciwnik = null;

    if (czekajacyGracz && czekajacyGracz.readyState === WebSocket.OPEN) {
        ws.przeciwnik = czekajacyGracz;
        czekajacyGracz.przeciwnik = ws;

        ws.send(Buffer.from([99, 1]));
        czekajacyGracz.send(Buffer.from([99, 0]));
        czekajacyGracz = null;
        console.log('Sparowano 2 graczy!');
    } else {
        czekajacyGracz = ws;
        console.log('Gracz czeka na przeciwnika...');
    }

    ws.on('message', (data) => {
        if (ws.przeciwnik && ws.przeciwnik.readyState === WebSocket.OPEN) {
            ws.przeciwnik.send(data);
        }
    });

    ws.on('close', () => {
        if (czekajacyGracz === ws) czekajacyGracz = null;
        if (ws.przeciwnik && ws.przeciwnik.readyState === WebSocket.OPEN) {
            ws.przeciwnik.send(Buffer.from([98]));
        }
    });
});

server.listen(port, () => {
    console.log('Serwer Brawl Heto (HTTP + WS) dziala na porcie ' + port);
});
