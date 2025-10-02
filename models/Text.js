import mongoose from 'mongoose';


const TextSchema = new mongoose.Schema(
    {
        // Texto em português para digitação
        content: { type: String, required: true },
        source: { type: String, default: 'Coleção Interna' },
        length: { type: Number, default: 0 }
    },
    { timestamps: true }
);


TextSchema.pre('save', function (next) {
    this.length = this.content.length;
    next();
});


export default mongoose.model('Text', TextSchema);