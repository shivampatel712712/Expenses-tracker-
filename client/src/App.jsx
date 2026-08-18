import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { PieChart, Pie, Tooltip, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6'];

const categories = ['Food', 'Travel', 'Shopping', 'Education', 'Bills', 'Entertainment', 'Health', 'Other'];

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [authMode, setAuthMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [transactions, setTransactions] = useState([]);
  const [tx, setTx] = useState({ type: 'expense', title: '', amount: '', category: 'Food', description: '', notes: '', time: new Date().toTimeString().slice(0, 5), paymentStatus: 'offline', date: new Date().toISOString().slice(0, 10) });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [dark, setDark] = useState(localStorage.getItem('theme') || 'light');
  const [toasts, setToasts] = useState([]);
  const [editId, setEditId] = useState(null);
  const [editTx, setEditTx] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showBudget, setShowBudget] = useState(false);
  const [budgetForm, setBudgetForm] = useState({ category: 'Food', limit: '', month: new Date().toISOString().slice(0, 7) });
  const [budgets, setBudgets] = useState([]);
  const [profileForm, setProfileForm] = useState({ name: '', email: '' });
  const [passwordForm, setPasswordForm] = useState({ current: '', new: '' });
  const [filter, setFilter] = useState({ type: 'all', category: 'all', search: '', from: '', to: '' });
  const [user, setUser] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark);
    localStorage.setItem('theme', dark);
  }, [dark]);

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  };

  const load = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [txRes, userRes, budgetRes] = await Promise.all([
        axios.get(API + '/transactions', { headers: { Authorization: 'Bearer ' + token } }),
        axios.get(API + '/user/profile', { headers: { Authorization: 'Bearer ' + token } }),
        axios.get(API + '/budgets', { headers: { Authorization: 'Bearer ' + token } })
      ]);
      setTransactions(txRes.data);
      setUser(userRes.data);
      setProfileForm({ name: userRes.data.name, email: userRes.data.email });
      setBudgets(budgetRes.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load data');
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [token]);

  const submitAuth = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const r = await axios.post(API + '/auth/' + authMode, form);
      if (authMode === 'login') {
        localStorage.setItem('token', r.data.token);
        setToken(r.data.token);
        addToast('Welcome back!');
      } else {
        setAuthMode('login');
        setForm({ name: '', email: '', password: '' });
        addToast('Account created! Please login.');
      }
    } catch (e) {
      setError(e.response?.data?.message || 'Something went wrong');
    }
    setLoading(false);
  };

  const addTx = async (e) => {
    e.preventDefault();
    if (!tx.title || !tx.amount) return;
    setLoading(true);
    try {
      await axios.post(API + '/transactions', { ...tx, amount: Number(tx.amount) }, { headers: { Authorization: 'Bearer ' + token } });
      setTx({ type: 'expense', title: '', amount: '', category: 'Food', description: '', notes: '', time: new Date().toTimeString().slice(0, 5), paymentStatus: 'offline', date: new Date().toISOString().slice(0, 10) });
      addToast('Transaction added!');
      load();
    } catch (e) {
      setError(e.response?.data?.message || 'Could not add transaction');
    }
    setLoading(false);
  };

  const updateTx = async () => {
    if (!editTx) return;
    setLoading(true);
    try {
      await axios.put(API + '/transactions/' + editId, { ...editTx, amount: Number(editTx.amount) }, { headers: { Authorization: 'Bearer ' + token } });
      setEditId(null);
      setEditTx(null);
      addToast('Transaction updated!');
      load();
    } catch (e) {
      setError(e.response?.data?.message || 'Could not update transaction');
    }
    setLoading(false);
  };

  const del = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await axios.delete(API + '/transactions/' + id, { headers: { Authorization: 'Bearer ' + token } });
      addToast('Transaction deleted');
      load();
    } catch (e) {
      setError(e.response?.data?.message || 'Could not delete');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setTransactions([]);
    setUser(null);
    setBudgets([]);
    addToast('Logged out successfully');
  };

  const updateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await axios.put(API + '/user/profile', profileForm, { headers: { Authorization: 'Bearer ' + token } });
      setUser(r.data);
      addToast('Profile updated');
      setShowProfile(false);
    } catch (e) {
      setError(e.response?.data?.message || 'Could not update profile');
    }
    setLoading(false);
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.put(API + '/user/password', passwordForm, { headers: { Authorization: 'Bearer ' + token } });
      setPasswordForm({ current: '', new: '' });
      addToast('Password changed successfully');
    } catch (e) {
      setError(e.response?.data?.message || 'Could not change password');
    }
    setLoading(false);
  };

  const saveBudget = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(API + '/budgets', { ...budgetForm, limit: Number(budgetForm.limit) }, { headers: { Authorization: 'Bearer ' + token } });
      setBudgetForm({ category: 'Food', limit: '', month: new Date().toISOString().slice(0, 7) });
      addToast('Budget saved');
      load();
    } catch (e) {
      setError(e.response?.data?.message || 'Could not save budget');
    }
    setLoading(false);
  };

  const deleteBudget = async (id) => {
    try {
      await axios.delete(API + '/budgets/' + id, { headers: { Authorization: 'Bearer ' + token } });
      addToast('Budget removed');
      load();
    } catch (e) {
      setError(e.response?.data?.message || 'Could not delete budget');
    }
  };

  const exportCSV = () => {
    const headers = ['Date', 'Time', 'Type', 'Title', 'Category', 'Amount', 'Description', 'Notes', 'Payment Status'];
    const rows = filtered.map(t => [t.date, t.time || '', t.type, t.title, t.category, t.amount, t.description || '', t.notes || '', t.paymentStatus || ''].join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'transactions.csv';
    a.click();
    URL.revokeObjectURL(url);
    addToast('CSV exported!');
  };

  const income = transactions.filter(x => x.type === 'income').reduce((a, x) => a + x.amount, 0);
  const expense = transactions.filter(x => x.type === 'expense').reduce((a, x) => a + x.amount, 0);
  const balance = income - expense;

  const filtered = transactions.filter(t => {
    if (filter.type !== 'all' && t.type !== filter.type) return false;
    if (filter.category !== 'all' && t.category !== filter.category) return false;
    if (filter.search && !t.title.toLowerCase().includes(filter.search.toLowerCase())) return false;
    if (filter.from && t.date < filter.from) return false;
    if (filter.to && t.date > filter.to) return false;
    return true;
  });

  const pieData = categories.map(c => {
    const value = filtered.filter(x => x.type === 'expense' && x.category === c).reduce((a, x) => a + x.amount, 0);
    const total = filtered.filter(x => x.type === 'expense').reduce((a, x) => a + x.amount, 0);
    const pct = total > 0 ? ((value / total) * 100).toFixed(0) : 0;
    return { name: c, value, pct };
  }).filter(x => x.value > 0);

  const monthlyData = [];
  const monthMap = {};
  transactions.forEach(t => {
    const m = t.date.slice(0, 7);
    if (!monthMap[m]) monthMap[m] = { month: m, income: 0, expense: 0 };
    monthMap[m][t.type] += t.amount;
  });
  Object.values(monthMap).sort((a, b) => a.month.localeCompare(b.month)).forEach(d => monthlyData.push(d));

  const getBudgetStatus = (budget) => {
    if (!budget) return null;
    const spent = filtered.filter(t => t.type === 'expense' && t.category === budget.category && t.date.startsWith(budget.month)).reduce((a, x) => a + x.amount, 0);
    const pct = Math.min((spent / budget.limit) * 100, 100);
    let status = 'safe';
    if (pct >= 90) status = 'danger';
    else if (pct >= 70) status = 'warning';
    return { ...budget, spent, pct, status };
  };

  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>{authMode === 'login' ? 'Welcome Back' : 'Create Account'}</h1>
          <p className="subtitle">{authMode === 'login' ? 'Sign in to manage your expenses' : 'Start tracking your finances'}</p>
          <form onSubmit={submitAuth}>
            {authMode === 'register' && (
              <div className="form-group">
                <label>Full Name</label>
                <input placeholder="Enter your name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
            )}
            <div className="form-group">
              <label>Email</label>
              <input type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" placeholder="Enter password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required minLength={6} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Please wait...' : authMode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
          <button className="btn btn-link" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setError(''); }}>
            {authMode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
          {error && <p className="error-msg">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <>
      <header>
        <h1><span style={{ fontSize: '24px' }}>💰</span> Expense Tracker</h1>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => setDark(d => d === 'light' ? 'dark' : 'light')} title="Toggle theme">
            {dark === 'light' ? '🌙' : '☀️'}
          </button>
          <button className="icon-btn" onClick={() => setShowProfile(true)} title="Profile">👤</button>
          <button className="btn btn-sm btn-secondary" onClick={logout}>Logout</button>
        </div>
      </header>

      <main>
        <div className="stats-grid">
          <div className="stat-card income">
            <span className="label">Income</span>
            <span className="value">₹{income.toFixed(2)}</span>
          </div>
          <div className="stat-card expense">
            <span className="label">Expenses</span>
            <span className="value">₹{expense.toFixed(2)}</span>
          </div>
          <div className="stat-card balance">
            <span className="label">Balance</span>
            <span className="value">₹{balance.toFixed(2)}</span>
          </div>
        </div>

        <div className="content-grid">
          <section className="card">
            <h2>Add Transaction</h2>
            <form onSubmit={addTx}>
              <div className="two-col-form">
                <div className="form-group">
                  <label>Type</label>
                  <select value={tx.type} onChange={e => setTx({ ...tx, type: e.target.value })}>
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select value={tx.category} onChange={e => setTx({ ...tx, category: e.target.value })}>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="two-col-form">
                <div className="form-group">
                  <label>Title</label>
                  <input placeholder="e.g. Grocery shopping" value={tx.title} onChange={e => setTx({ ...tx, title: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Amount (₹)</label>
                  <input type="number" min="0" step="0.01" placeholder="0.00" value={tx.amount} onChange={e => setTx({ ...tx, amount: e.target.value })} required />
                </div>
              </div>
              <div className="two-col-form">
                <div className="form-group">
                  <label>Date</label>
                  <input type="date" value={tx.date} onChange={e => setTx({ ...tx, date: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Time</label>
                  <input type="time" value={tx.time} onChange={e => setTx({ ...tx, time: e.target.value })} />
                </div>
              </div>
              <div className="two-col-form">
                <div className="form-group">
                  <label>Description</label>
                  <input placeholder="Short description" value={tx.description} onChange={e => setTx({ ...tx, description: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Notes</label>
                  <input placeholder="Additional notes" value={tx.notes} onChange={e => setTx({ ...tx, notes: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Payment Status</label>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', padding: '10px 16px', border: `1px solid ${tx.paymentStatus === 'online' ? 'var(--primary)' : 'var(--border)'}`, borderRadius: '8px', background: tx.paymentStatus === 'online' ? 'rgba(99,102,241,0.05)' : 'transparent' }}>
                    <input type="radio" name="paymentStatus" value="online" checked={tx.paymentStatus === 'online'} onChange={e => setTx({ ...tx, paymentStatus: e.target.value })} style={{ accentColor: 'var(--primary)' }} />
                    <span>💳 Online</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', padding: '10px 16px', border: `1px solid ${tx.paymentStatus === 'offline' ? 'var(--primary)' : 'var(--border)'}`, borderRadius: '8px', background: tx.paymentStatus === 'offline' ? 'rgba(99,102,241,0.05)' : 'transparent' }}>
                    <input type="radio" name="paymentStatus" value="offline" checked={tx.paymentStatus === 'offline'} onChange={e => setTx({ ...tx, paymentStatus: e.target.value })} style={{ accentColor: 'var(--primary)' }} />
                    <span>💵 Offline / Cash</span>
                  </label>
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving...' : 'Add Transaction'}
              </button>
            </form>
          </section>

          <section className="card">
            <h2>Expense Breakdown</h2>
            {pieData.length > 0 ? (
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={95} label={({ name, pct }) => `${name} ${pct}%`}>
                      {pieData.map((entry, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(value) => `₹${value.toFixed(2)}`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="empty-state">No expense data yet.</div>
            )}
          </section>
        </div>

        {monthlyData.length > 0 && (
          <section className="card" style={{ marginBottom: '24px' }}>
            <h2>Monthly Overview</h2>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={dark === 'dark' ? '#334155' : '#e2e8f0'} />
                  <XAxis dataKey="month" tick={{ fill: dark === 'dark' ? '#cbd5e1' : '#475569', fontSize: 12 }} />
                  <YAxis tick={{ fill: dark === 'dark' ? '#cbd5e1' : '#475569', fontSize: 12 }} />
                  <Tooltip formatter={(value) => `₹${value.toFixed(2)}`} />
                  <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} name="Income" />
                  <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} name="Expense" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

        <section className="card" style={{ marginBottom: '24px' }}>
          <h2>Recent Transactions</h2>
          <div className="filters">
            <input placeholder="Search..." value={filter.search} onChange={e => setFilter({ ...filter, search: e.target.value })} />
            <select value={filter.type} onChange={e => setFilter({ ...filter, type: e.target.value })}>
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            <select value={filter.category} onChange={e => setFilter({ ...filter, category: e.target.value })}>
              <option value="all">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <input type="date" value={filter.from} onChange={e => setFilter({ ...filter, from: e.target.value })} />
            <input type="date" value={filter.to} onChange={e => setFilter({ ...filter, to: e.target.value })} />
            <button className="btn btn-sm btn-secondary" onClick={exportCSV}>Export CSV</button>
          </div>
          <div className="tx-list scrollbar-thin">
            {filtered.length === 0 ? (
              <div className="empty-state">No transactions found.</div>
            ) : (
              filtered.map(x => (
                <div className="tx-row" key={x._id}>
                  <div className="tx-info">
                    <div className="tx-title">{x.title}</div>
                    <div className="tx-meta">
                      <span className={`badge badge-${x.type}`}>{x.type}</span>
                      {' '}{x.category} • {new Date(x.date).toLocaleDateString()}{x.time ? ` • ${x.time}` : ''}
                    </div>
                    {(x.notes || x.description) && (
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px', fontStyle: 'italic' }}>
                        {x.notes || x.description}
                      </div>
                    )}
                    {x.paymentStatus && (
                      <span className={`badge ${x.paymentStatus === 'online' ? 'badge-income' : 'badge-expense'}`} style={{ marginTop: '4px' }}>
                        {x.paymentStatus === 'online' ? '💳 Online' : '💵 Offline'}
                      </span>
                    )}
                  </div>
                  <div className={`tx-amount ${x.type}`}>₹{x.amount.toFixed(2)}</div>
                  <div className="tx-actions">
                    <button onClick={() => { setEditId(x._id); setEditTx({ ...x }); }}>Edit</button>
                    <button onClick={() => del(x._id)}>Delete</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="card" style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ margin: 0 }}>Budgets</h2>
            <button className="btn btn-sm btn-secondary" onClick={() => setShowBudget(!showBudget)}>
              {showBudget ? 'Hide Form' : 'Add Budget'}
            </button>
          </div>
          {showBudget && (
            <form onSubmit={saveBudget} style={{ marginBottom: '20px' }}>
              <div className="two-col-form">
                <div className="form-group">
                  <label>Category</label>
                  <select value={budgetForm.category} onChange={e => setBudgetForm({ ...budgetForm, category: e.target.value })}>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Monthly Limit (₹)</label>
                  <input type="number" min="0" step="0.01" placeholder="5000" value={budgetForm.limit} onChange={e => setBudgetForm({ ...budgetForm, limit: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label>Month</label>
                <input type="month" value={budgetForm.month} onChange={e => setBudgetForm({ ...budgetForm, month: e.target.value })} required />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save Budget'}</button>
            </form>
          )}
          {budgets.length === 0 ? (
            <div className="empty-state">No budgets set yet. Add one to track your spending limits.</div>
          ) : (
            <div>
              {budgets.map(b => {
                const status = getBudgetStatus(b);
                return (
                  <div className="budget-item" key={b._id}>
                    <div className="budget-info">
                      <div className="budget-cat">{b.category}</div>
                      <div className="budget-limit">Limit: ₹{b.limit.toFixed(2)} • {b.month}</div>
                      {status && (
                        <>
                          <div className="progress-bar">
                            <div className={`progress-fill ${status.status}`} style={{ width: status.pct + '%' }}></div>
                          </div>
                          <div style={{ fontSize: '12px', marginTop: '4px', color: 'var(--text-muted)' }}>
                            Spent: ₹{status.spent.toFixed(2)} ({status.pct.toFixed(0)}%)
                          </div>
                        </>
                      )}
                    </div>
                    <button className="btn btn-sm btn-danger" onClick={() => deleteBudget(b._id)}>Remove</button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {editId && editTx && (
        <div className="modal-overlay" onClick={() => { setEditId(null); setEditTx(null); }}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Edit Transaction</h3>
            <div className="two-col-form">
              <div className="form-group">
                <label>Type</label>
                <select value={editTx.type} onChange={e => setEditTx({ ...editTx, type: e.target.value })}>
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>
              <div className="form-group">
                <label>Category</label>
                <select value={editTx.category} onChange={e => setEditTx({ ...editTx, category: e.target.value })}>
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Title</label>
              <input value={editTx.title} onChange={e => setEditTx({ ...editTx, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Amount (₹)</label>
              <input type="number" min="0" step="0.01" value={editTx.amount} onChange={e => setEditTx({ ...editTx, amount: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" value={editTx.date?.slice(0, 10)} onChange={e => setEditTx({ ...editTx, date: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Time</label>
              <input type="time" value={editTx.time || ''} onChange={e => setEditTx({ ...editTx, time: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={editTx.description || ''} onChange={e => setEditTx({ ...editTx, description: e.target.value })} rows={2}></textarea>
            </div>
            <div className="form-group">
              <label>Notes</label>
              <textarea value={editTx.notes || ''} onChange={e => setEditTx({ ...editTx, notes: e.target.value })} rows={2}></textarea>
            </div>
            <div className="form-group">
              <label>Payment Status</label>
              <div style={{ display: 'flex', gap: '12px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', padding: '10px 16px', border: `1px solid ${editTx.paymentStatus === 'online' ? 'var(--primary)' : 'var(--border)'}`, borderRadius: '8px', background: editTx.paymentStatus === 'online' ? 'rgba(99,102,241,0.05)' : 'transparent' }}>
                  <input type="radio" name="editPaymentStatus" value="online" checked={editTx.paymentStatus === 'online'} onChange={e => setEditTx({ ...editTx, paymentStatus: e.target.value })} style={{ accentColor: 'var(--primary)' }} />
                  <span>💳 Online</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', padding: '10px 16px', border: `1px solid ${editTx.paymentStatus === 'offline' ? 'var(--primary)' : 'var(--border)'}`, borderRadius: '8px', background: editTx.paymentStatus === 'offline' ? 'rgba(99,102,241,0.05)' : 'transparent' }}>
                  <input type="radio" name="editPaymentStatus" value="offline" checked={editTx.paymentStatus === 'offline'} onChange={e => setEditTx({ ...editTx, paymentStatus: e.target.value })} style={{ accentColor: 'var(--primary)' }} />
                  <span>💵 Offline / Cash</span>
                </label>
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => { setEditId(null); setEditTx(null); }}>Cancel</button>
              <button className="btn btn-primary" onClick={updateTx} disabled={loading}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {showProfile && (
        <div className="modal-overlay" onClick={() => setShowProfile(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Your Profile</h3>
            {user && (
              <div className="profile-card" style={{ marginBottom: '20px' }}>
                <div className="profile-avatar">{user.name.charAt(0).toUpperCase()}</div>
                <div className="profile-info">
                  <h3>{user.name}</h3>
                  <p>{user.email}</p>
                </div>
              </div>
            )}
            <form onSubmit={updateProfile}>
              <div className="form-group">
                <label>Full Name</label>
                <input value={profileForm.name} onChange={e => setProfileForm({ ...profileForm, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" value={profileForm.email} onChange={e => setProfileForm({ ...profileForm, email: e.target.value })} required />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>Update Profile</button>
            </form>
            <div className="section-divider"></div>
            <h3 style={{ marginBottom: '16px' }}>Change Password</h3>
            <form onSubmit={changePassword}>
              <div className="form-group">
                <label>Current Password</label>
                <input type="password" value={passwordForm.current} onChange={e => setPasswordForm({ ...passwordForm, current: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input type="password" value={passwordForm.new} onChange={e => setPasswordForm({ ...passwordForm, new: e.target.value })} required minLength={6} />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>Change Password</button>
            </form>
          </div>
        </div>
      )}

      {loading && (
        <div className="loading-spinner">
          <div className="spinner"></div>
        </div>
      )}

      {toasts.length > 0 && (
        <div className="toast-container">
          {toasts.map(t => (
            <div key={t.id} className={`toast ${t.type}`}>
              <span>{t.type === 'success' ? '✓' : '✕'}</span>
              <span>{t.message}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export default App;
