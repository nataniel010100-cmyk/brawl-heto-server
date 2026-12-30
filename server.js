const WebSocket = require('ws');
const port = process.env.PORT || 8080;
const wss = new WebSocket.Server({ port });

let czekajacyGracz = null;
let nastepneId = 1;

wss.on('connection', (ws) => {
    ws.id = nastepneId++;
    ws.przeciwnik = null;

    // Automatyczne dobieranie w pary (Matchmaking!)
    if (czekajacyGracz && czekajacyGracz.readyState === WebSocket.OPEN) {
        ws.przeciwnik = czekajacyGracz;
        czekajacyGracz.przeciwnik = ws;

        // Wysyłamy obu graczom sygnał "Start meczu" (Komenda 99) + pozycję startową
        ws.send(Buffer.from([99, 1])); // Gracz 1 (po prawej)
        czekajacyGracz.send(Buffer.from([99, 0])); // Gracz 0 (po lewej)
        czekajacyGracz = null;
    } else {
        czekajacyGracz = ws;
    }

    // Przekazywanie wszystkich pakietów binarnych z GameMakera (ruch, ogień, obrażenia)
    ws.on('message', (data) => {
        if (ws.przeciwnik && ws.przeciwnik.readyState === WebSocket.OPEN) {
            ws.przeciwnik.send(data);
        }
    });

    ws.on('close', () => {
        if (czekajacyGracz === ws) czekajacyGracz = null;
        if (ws.przeciwnik && ws.przeciwnik.readyState === WebSocket.OPEN) {
            ws.przeciwnik.send(Buffer.from([98])); // Komenda 98 = przeciwnik wyszedł
        }
    });
});

console.log('Serwer Brawl Heto dziala na porcie ' + port);
