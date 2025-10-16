import mongoose, { Schema, Document, Types } from 'mongoose';

interface IAccount extends Document {
  userId: Types.ObjectId;
  balance: number;
  accountNumber: string;
}

const accountSchema: Schema<IAccount> = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  balance: { type: Number, default: 0 },
  accountNumber: { type: String, required: true, unique: true },
});

export default mongoose.model<IAccount>('Account', accountSchema);