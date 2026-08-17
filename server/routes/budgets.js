import express from 'express';
import Budget from '../models/Budget.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  const budgets = await Budget.find({ userId: req.userId }).sort({ month: -1 });
  res.json(budgets);
});

router.post('/', async (req, res) => {
  const { category, limit, month } = req.body;
  if (!category || !limit || !month) return res.status(400).json({ message: 'All fields are required' });
  const budget = await Budget.findOneAndUpdate(
    { userId: req.userId, category, month },
    { category, limit, month },
    { new: true, upsert: true }
  );
  res.json(budget);
});

router.put('/:id', async (req, res) => {
  const { category, limit, month } = req.body;
  const budget = await Budget.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    { category, limit, month },
    { new: true }
  );
  if (!budget) return res.status(404).json({ message: 'Budget not found' });
  res.json(budget);
});

router.delete('/:id', async (req, res) => {
  const budget = await Budget.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!budget) return res.status(404).json({ message: 'Budget not found' });
  res.json({ message: 'Deleted successfully' });
});

export default router;
