import mongoose from 'mongoose';


const ParticipantSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
        username: { type: String, required: true },
        wpm: { type: Number, default: 0 },
        accuracy: { type: Number, default: 0 },
        finishedAt: { type: Date }
    },
    { _id: false }
);


const RaceSchema = new mongoose.Schema(
    {
        roomId: { type: String, index: true },
        text: { type: mongoose.Schema.Types.ObjectId, ref: 'Text', required: true },
        startedAt: { type: Date },
        endedAt: { type: Date },
        participants: [ParticipantSchema]
    },
    { timestamps: true }
);


export default mongoose.model('Race', RaceSchema);