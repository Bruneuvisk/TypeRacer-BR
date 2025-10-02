import 'dotenv/config';
import { connectDB } from '../config/db.js';
import Text from '../models/Text.js';


await connectDB(process.env.MONGODB_URI);


const texts = [
    {
        content:
            'A digitação rápida é uma habilidade valiosa. Praticar um pouco todos os dias melhora sua precisão e velocidade.'
    },
    { content: 'O Brasil é um país de dimensões continentais, com cultura rica e diversidade única.' },
    { content: 'Escrever sem olhar para o teclado ajuda a aumentar o ritmo e a confiança ao digitar.' },
    { content: 'Persistência supera talento quando o assunto é desenvolver um novo hábito.' }
];


await Text.insertMany(texts);
console.log('Textos inseridos!');
process.exit(0);