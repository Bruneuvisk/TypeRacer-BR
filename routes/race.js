import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.js';
import Text from '../models/Text.js';


const router = Router();


// Cria uma sala simples
router.post('/criar', requireAuth, async (req, res) => {
    const { modo = 'clássico' } = req.body;
    // Redireciona para sala com roomId aleatório
    const roomId = Math.random().toString(36).slice(2, 8);
    res.redirect(`/c/${roomId}`);
});


// Entra/visualiza a sala
router.get('/c/:roomId', requireAuth, async (req, res) => {
    // Texto aleatório
    const count = await Text.countDocuments();
    const rand = Math.floor(Math.random() * count);
    const text = await Text.findOne().skip(rand);
    res.render('corrida', {
        title: `Sala #${req.params.roomId}`,
        roomId: req.params.roomId,
        text
    });
});


export default router;