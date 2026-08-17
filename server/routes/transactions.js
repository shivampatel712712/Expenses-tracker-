import express from 'express';
import Transaction from '../models/Transaction.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  const items = await Transaction.find({ userId: req.userId }).sort({ date: -1 });
  res.json(items);
});

router.post('/', async (req, res) => {
  const item = await Transaction.create({ ...req.body, userId: req.userId });
  res.status(201).json(item);
});

router.put('/:id', async (req, res) => {
  const item = await Transaction.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    req.body, { new: true }
  );
  if (!item) return res.status(404).json({ message: 'Transaction not found' });
  res.json(item);
});

router.delete('/:id', async (req, res) => {
  const item = await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!item) return res.status(404).json({ message: 'Transaction not found' });
  res.json({ message: 'Deleted successfully' });
});

export default router;
