import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.js';
import Text from '../models/Text.js';


const router = Router();


router.get('/', async (req, res) => {
// Pega alguns textos para mostrar no herói
const texts = await Text.find().sort({ createdAt: -1 }).limit(6);
res.render('index', { title: 'Início', texts });
});


router.get('/sala', requireAuth, (req, res) => {
res.render('sala', { title: 'Salas' });
});


export default router;