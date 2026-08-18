import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['income', 'expense'], required: true },
  title: { type: String, required: true },
  amount: { type: Number, required: true, min: 0 },
  category: { type: String, default: 'Other' },
  description: { type: String, default: '' },
  notes: { type: String, default: '' },
  time: { type: String, default: '' },
  paymentStatus: { type: String, enum: ['online', 'offline'], default: 'offline' },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('Transaction', transactionSchema);
