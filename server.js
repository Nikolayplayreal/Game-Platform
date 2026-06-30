const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

const users = {};
const lobbies = {};

io.on('connection', (socket) => {
    const ip = socket.handshake.address;
    console.log('✅ Подключился:', ip);

    socket.on('login', (name) => {
        if (!users[ip]) {
            users[ip] = { name: name || 'Player', coins: 10, rating: 0, socketId: socket.id };
        } else {
            users[ip].socketId = socket.id;
        }
        socket.emit('profile', users[ip]);
    });

    socket.on('searchUsers', (query) => {
        const results = Object.values(users).filter(u =>
            u.name.toLowerCase().includes(query.toLowerCase())
        );
        socket.emit('searchResults', results);
    });

    socket.on('createLobby', ({ game, host }) => {
        const lobbyId = Date.now().toString();
        lobbies[lobbyId] = { game, host, players: [host], status: 'waiting' };
        socket.join(lobbyId);
        socket.emit('lobbyCreated', lobbyId);
        io.emit('lobbyList', Object.values(lobbies));
    });

    socket.on('joinLobby', (lobbyId) => {
        const lobby = lobbies[lobbyId];
        if (lobby && lobby.players.length < 2) {
            lobby.players.push(users[ip]?.name || 'Player');
            socket.join(lobbyId);
            io.to(lobbyId).emit('lobbyUpdate', lobby);
        }
    });

    socket.on('getLobbies', () => {
        socket.emit('lobbyList', Object.values(lobbies));
    });

    socket.on('allOrNothing', ({ stake }) => {
        const user = users[ip];
        if (!user || stake > user.coins || stake < 0) return;

        const rand = Math.random();
        let multiplier = 0;
        if (rand < 0.001) multiplier = 100;
        else if (rand < 0.01) multiplier = 5;
        else if (rand < 0.10) multiplier = 2;
        else if (rand < 0.40) multiplier = 1.5;
        else if (rand < 0.70) multiplier = 1;

        const win = Math.floor(stake * multiplier);
        user.coins += win - stake;

        socket.emit('allOrNothingResult', { win, multiplier, newCoins: user.coins });
    });

    socket.on('disconnect', () => {
        console.log('❌ Отключился:', ip);
    });
});

server.listen(3000, () => {
    console.log('🚀 Platform запущен: http://localhost:3000');
});