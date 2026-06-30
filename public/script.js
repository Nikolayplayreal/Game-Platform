const socket = io();
let currentUser = null;
let platform = 'desktop'; // по умолчанию

// ============ ВЫБОР ПЛАТФОРМЫ ============
document.getElementById('desktopBtn').addEventListener('click', () => {
    platform = 'desktop';
    document.getElementById('platformSelect').style.display = 'none';
    document.getElementById('login').style.display = 'block';
    document.body.classList.remove('mobile');
});

document.getElementById('mobileBtn').addEventListener('click', () => {
    platform = 'mobile';
    document.getElementById('platformSelect').style.display = 'none';
    document.getElementById('login').style.display = 'block';
    document.body.classList.add('mobile');
});

// ============ ЛОГИН ============
document.getElementById('loginBtn').addEventListener('click', () => {
    const name = document.getElementById('username').value.trim() || 'Player';
    socket.emit('login', name);
});

socket.on('profile', (user) => {
    currentUser = user;
    document.getElementById('login').style.display = 'none';
    document.getElementById('main').style.display = 'block';
    document.getElementById('userName').textContent = '👤 ' + user.name;
    document.getElementById('userCoins').textContent = '🪙 ' + user.coins;
    document.getElementById('userRating').textContent = '⭐ ' + user.rating;
});

// ============ МЕНЮ ============
document.getElementById('searchBtn').addEventListener('click', () => {
    document.getElementById('searchPanel').style.display = 'block';
    document.getElementById('gamesPanel').style.display = 'none';
    document.getElementById('lobbyPanel').style.display = 'none';
});

document.getElementById('gamesBtn').addEventListener('click', () => {
    document.getElementById('searchPanel').style.display = 'none';
    document.getElementById('gamesPanel').style.display = 'block';
    document.getElementById('lobbyPanel').style.display = 'none';
});

document.getElementById('lobbyBtn').addEventListener('click', () => {
    document.getElementById('searchPanel').style.display = 'none';
    document.getElementById('gamesPanel').style.display = 'none';
    document.getElementById('lobbyPanel').style.display = 'block';
    socket.emit('getLobbies');
});

// ============ ПОИСК ============
document.getElementById('searchInput').addEventListener('input', (e) => {
    socket.emit('searchUsers', e.target.value);
});

socket.on('searchResults', (users) => {
    const ul = document.getElementById('searchResults');
    ul.innerHTML = users.map(u => `<li>${u.name} | ⭐${u.rating}</li>`).join('');
});

// ============ ЛОББИ ============
document.getElementById('createLobbyBtn').addEventListener('click', () => {
    if (!currentUser) return;
    socket.emit('createLobby', { game: 'tic', host: currentUser.name });
});

socket.on('lobbyCreated', (id) => {
    alert('Лобби создано! ID: ' + id);
});

socket.on('lobbyList', (lobbies) => {
    const ul = document.getElementById('lobbyList');
    ul.innerHTML = lobbies.map(l =>
        `<li onclick="joinLobby('${l.host}')">${l.game} | Хост: ${l.host} | ${l.players.join(', ')}</li>`
    ).join('');
});

window.joinLobby = (host) => {
    socket.emit('joinLobby', host);
};

// ============ ВСЁ ИЛИ НИЧЕГО ============
document.getElementById('allOrNothingBtn').addEventListener('click', () => {
    if (!currentUser) return;
    const stake = prompt(`Введите количество монет (0 - ${currentUser.coins}):`);
    if (stake === null) return;
    const num = parseInt(stake);
    if (isNaN(num) || num < 0 || num > currentUser.coins) {
        alert('Некорректная ставка!');
        return;
    }
    socket.emit('allOrNothing', { stake: num });
});

socket.on('allOrNothingResult', ({ win, multiplier, newCoins }) => {
    if (multiplier === 0) {
        alert('😞 Проигрыш! Монет убыло.');
    } else {
        alert(`🎉 Выигрыш: ${win} монет! (x${multiplier})`);
    }
    currentUser.coins = newCoins;
    document.getElementById('userCoins').textContent = '🪙 ' + newCoins;
});

// ============ ЗАГЛУШКА ДЛЯ ИГР ============
document.querySelectorAll('.game-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        alert('Игра "' + btn.textContent + '" пока в разработке!');
    });
});