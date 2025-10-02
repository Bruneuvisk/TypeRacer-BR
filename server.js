import 'dotenv/config';
import path from 'path';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import { fileURLToPath } from 'url';
import { createServer } from 'http';
import Text from './models/Text.js';


import { connectDB } from './config/db.js';
import { injectUser, flashMessages } from './middlewares/auth.js';
import expressLayouts from "express-ejs-layouts";



import authRoutes from './routes/auth.js';
import indexRoutes from './routes/index.js';
import raceRoutes from './routes/race.js';


import { setupSockets } from './socket.js';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const httpServer = createServer(app);

// DB
await connectDB(process.env.MONGODB_URI);

async function ensureDefaultTexts() {
  const count = await Text.countDocuments();
  if (count === 0) {
    await Text.insertMany([
      {
        content:
          'A digitação rápida é uma habilidade valiosa. Praticar um pouco todos os dias melhora sua precisão e velocidade.',
        source: 'Seed automático'
      },
      {
        content:
          'O Brasil é um país de dimensões continentais, com cultura rica e diversidade única.',
        source: 'Seed automático'
      },
      {
        content:
          'Escrever sem olhar para o teclado ajuda a aumentar o ritmo e a confiança ao digitar.',
        source: 'Seed automático'
      }
    ]);
    console.log('[Seed] Textos padrão criados.');
  }
}

await ensureDefaultTexts();
// Sessão
const sessionMiddleware = session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 },
    store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI })
});


app.use(sessionMiddleware);


// Segurança básica
app.use(helmet({ contentSecurityPolicy: false }));
app.use(morgan('dev'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());


// EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);            // << habilita layouts
app.set('layout', 'layout'); 


// Static
app.use('/public', express.static(path.join(__dirname, 'public')));


// Locals
app.use(injectUser);
app.use(flashMessages);
app.use((req, res, next) => {
    res.locals.appName = process.env.APP_NAME || 'Typeracer BR';
    next();
});


// Rotas
app.use('/', indexRoutes);
app.use('/', authRoutes);
app.use('/', raceRoutes);


// 404
app.use((req, res) => {
    res.status(404).render('index', { title: 'Não encontrado', texts: [] });
});


// Sockets + Sessão compartilhada
const io = setupSockets(httpServer);
io.engine.use(sessionMiddleware);


const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
    console.log(`[HTTP] Servidor no http://localhost:${PORT}`);
});