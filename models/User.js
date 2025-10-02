import mongoose from 'mongoose';


const UserSchema = new mongoose.Schema(
    {
        username: { type: String, required: true, unique: true, trim: true },
        passwordHash: { type: String, required: true },
        // Estatísticas agregadas simples
        bestWPM: { type: Number, default: 0 },
        races: { type: Number, default: 0 }
    },
    { timestamps: true }
);


export default mongoose.model('User', UserSchema);