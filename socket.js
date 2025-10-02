// Lógica de salas, contagem regressiva e progresso por Socket.IO
import { Server } from 'socket.io';
import Race from './models/Race.js';


// Estado em memória por sala (suficiente para MVP)
const rooms = new Map();


function wordsPerMinute(charsTyped, msElapsed) {
    // WPM padrão: 5 chars por palavra
    const minutes = msElapsed / 60000;
    const words = charsTyped / 5;
    return Math.max(0, Math.round(words / minutes));
}


export function setupSockets(httpServer) {
    const io = new Server(httpServer);


    io.on('connection', (socket) => {
        // Entrar na sala
        socket.on('joinRoom', async ({ roomId, username, textId }) => {
            socket.join(roomId);
            if (!rooms.has(roomId)) {
                rooms.set(roomId, {
                    textId,
                    started: false,
                    startTime: null,
                    countdown: 5,
                    players: new Map() // socket.id -> { username, progress, errors }
                });
            }
            const state = rooms.get(roomId);
            state.players.set(socket.id, { username, progress: 0, errors: 0, finished: false });
            io.to(roomId).emit('players', serializePlayers(state.players));
        });


        // Host/qualquer um pode pedir para iniciar (MVP)
        socket.on('startRace', ({ roomId }) => {
            const state = rooms.get(roomId);
            if (!state || state.started) return;
            state.started = true;
            state.countdown = 5;
            io.to(roomId).emit('countdown', state.countdown);
            const tick = setInterval(() => {
                state.countdown -= 1;
                if (state.countdown <= 0) {
                    clearInterval(tick);
                    state.startTime = Date.now();
                    io.to(roomId).emit('go');
                } else {
                    io.to(roomId).emit('countdown', state.countdown);
                }
            }, 1000);
        });


        // Progresso vindo do cliente
        socket.on('progress', ({ roomId, progress, errors, length }) => {
            const state = rooms.get(roomId);
            if (!state || !state.started || !state.startTime) return;
            const p = state.players.get(socket.id);
            if (!p) return;
            p.progress = progress; // caracteres corretos
            p.errors = errors;


            const ms = Date.now() - state.startTime;
            const wpm = wordsPerMinute(progress, ms);
        })
    })
    return io;
}

function serializePlayers(map) {
    return Array.from(map.entries()).map(([id, v]) => ({ id, ...v }));
}