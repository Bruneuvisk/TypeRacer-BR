// Cliente da corrida — tudo em português e comentado
// Cliente da corrida — tudo em português e comentado
const socket = io();


const roomId = window.__RACE__.roomId;
const textId = window.__RACE__.textId;
const username = window.__RACE__.username;


const input = document.getElementById('input');
const ref = document.getElementById('reference');
const bar = document.getElementById('bar');
const wpmEl = document.getElementById('wpm');
const accEl = document.getElementById('acc');
const countdownEl = document.getElementById('countdown');
const playersEl = document.getElementById('players');
const startBtn = document.getElementById('startBtn');


const refText = ref.textContent;

let started = false;
let startTime = null;
let progress = 0; // caracteres corretos
let errors = 0; // número de erros cometidos


// Entrar na sala
socket.emit('joinRoom', { roomId, username, textId });


startBtn.addEventListener('click', () => {
    socket.emit('startRace', { roomId });
});


socket.on('players', (players) => {
    playersEl.innerHTML = players
        .map(p => `<div class="player"><span>${p.username}</span><div class="player__bar"><div style="width:${(p.progress / refText.length) * 100}%"></div></div></div>`)
        .join('');
});


socket.on('countdown', (sec) => {
    countdownEl.textContent = `Começa em ${sec}…`;
});


socket.on('go', () => {
    countdownEl.textContent = 'Vai!';
    started = true;
    startTime = Date.now();
    input.removeAttribute('disabled');
    input.focus();
    setTimeout(() => (countdownEl.textContent = ''), 800);
});


socket.on('playerUpdate', (p) => {
    // Atualiza barras dos outros jogadores
    const nodes = playersEl.querySelectorAll('.player');
    // (MVP simples: re-render via 'players' em intervalos; aqui deixamos assim)
});


socket.on('finished', ({ username, wpm, accuracy }) => {
    const div = document.createElement('div');
    div.className = 'toast';
    div.textContent = `${username} terminou — ${wpm} WPM · ${accuracy}%`;
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 4000);
});


// Digitação local
input.addEventListener('input', () => {
    if (!started) return;
    const val = input.value;
    // Calcula progresso e erros: percorre char a char
    progress = 0;
    errors = 0;
    for (let i = 0; i < val.length; i++) {
        if (val[i] === refText[i]) progress++;
        else errors++;
    }


    const pct = Math.min(100, Math.round((progress / refText.length) * 100));
    bar.style.width = pct + '%';


    // WPM
    const ms = Date.now() - startTime;
    const wpm = Math.max(0, Math.round((progress / 5) / (ms / 60000)));
    wpmEl.textContent = wpm;


    // Acurácia
    const acc = Math.max(0, Math.round(((progress - errors) / Math.max(1, progress)) * 100));
    accEl.textContent = acc;


    // Notificar servidor
    socket.emit('progress', { roomId, progress, errors, length: refText.length });
});