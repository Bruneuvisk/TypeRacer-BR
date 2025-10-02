import { Router } from 'express';
import bcrypt from 'bcrypt';
import User from '../models/User.js';


const router = Router();


router.get('/login', (req, res) => {
    res.render('login', { title: 'Entrar' });
});


router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) {
        req.session.flash = { type: 'danger', message: 'Usuário ou senha inválidos.' };
        return res.redirect('/login');
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
        req.session.flash = { type: 'danger', message: 'Usuário ou senha inválidos.' };
        return res.redirect('/login');
    }
    req.session.user = { id: user._id, username: user.username };
    req.session.flash = { type: 'success', message: 'Bem-vindo(a) de volta!' };
    res.redirect('/');
});


router.get('/register', (req, res) => {
    res.render('register', { title: 'Criar conta' });
});


router.post('/register', async (req, res) => {
    const { username, password } = req.body;
    const exists = await User.findOne({ username });
    if (exists) {
        req.session.flash = { type: 'warning', message: 'Nome de usuário já utilizado.' };
        return res.redirect('/register');
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, passwordHash });
    req.session.user = { id: user._id, username: user.username };
    req.session.flash = { type: 'success', message: 'Conta criada com sucesso!' };
    res.redirect('/');
});


router.post('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
});


export default router;