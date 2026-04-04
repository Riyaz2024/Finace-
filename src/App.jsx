import React, { useState, useMemo, useEffect } from 'react';
import { 
  LayoutDashboard, Wallet, ArrowUpCircle, ArrowDownCircle, 
  Plus, Search, TrendingUp, Settings, LogOut, X, PieChart as PieIcon, 
  Filter, ArrowUpDown, Lightbulb, Heart
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart as RePie, Pie, Cell 
} from 'recharts';
import './App.css';

const INITIAL_DATA = [
  { id: 1, date: '2024-05-01', amount: 85000, category: 'Salary', type: 'income' },
  { id: 2, date: '2024-05-02', amount: 2400, category: 'Food', type: 'expense' },
  { id: 3, date: '2024-05-05', amount: 12500, category: 'Freelance', type: 'income' },
  { id: 4, date: '2024-05-07', amount: 18000, category: 'Rent', type: 'expense' },
  { id: 5, date: '2024-05-08', amount: 3500, category: 'Shopping', type: 'expense' },
];

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#0ea5e9'];

const App = () => {
  // Safe LocalStorage Initialization
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem('fin_txs');
      return saved ? JSON.parse(saved) : INITIAL_DATA;
    } catch (e) {
      return INITIAL_DATA;
    }
  });

  const [role, setRole] = useState('admin');
  const [theme, setTheme] = useState('dark');
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const [formData, setFormData] = useState({ category: '', amount: '', type: 'expense' });

  // Sync with LocalStorage
  useEffect(() => {
    localStorage.setItem('fin_txs', JSON.stringify(transactions));
  }, [transactions]);

  const formatINR = (num) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', maximumFractionDigits: 0,
    }).format(num);
  };

  const processedTransactions = useMemo(() => {
    let result = [...transactions].filter(t => {
      const matchesSearch = t.category.toLowerCase().includes(search.toLowerCase());
      const matchesType = role === 'admin' 
        ? (filterType === 'all' || t.type === filterType)
        : true; 
      return matchesSearch && matchesType;
    });

    return result.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
      if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [transactions, search, filterType, role, sortConfig]);

  // DERIVED STATE: Calculation for Net, Income, Expenses, and Savings Rate
  const totals = useMemo(() => {
    const inc = transactions.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0);
    const exp = transactions.filter(t => t.type === 'expense').reduce((a, b) => a + b.amount, 0);
    const bal = inc - exp;
    return { 
      income: inc, 
      expenses: exp, 
      balance: bal,
      savingsRate: inc > 0 ? Math.max(0, ((bal / inc) * 100)).toFixed(1) : 0
    };
  }, [transactions]);

  // DERIVED STATE: Group expenses by category for Pie Chart and Insights
  const categoryData = useMemo(() => {
    const data = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
      data[t.category] = (data[t.category] || 0) + t.amount;
    });
    return Object.keys(data).map(name => ({ name, value: data[name] }));
  }, [transactions]);

  const chartData = useMemo(() => {
    let bal = 0;
    // We reverse a copy to calculate cumulative balance correctly
    return [...transactions].reverse().map(t => {
      bal += t.type === 'income' ? t.amount : -t.amount;
      return { date: t.date, balance: bal };
    });
  }, [transactions]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!formData.category || !formData.amount) return;

    const newTx = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      amount: parseFloat(formData.amount),
      category: formData.category,
      type: formData.type
    };

    setTransactions(prev => [newTx, ...prev]);
    setShowModal(false);
    setFormData({ category: '', amount: '', type: 'expense' });
  };

  return (
    <div className={`app-container ${theme}`}>
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="logo">
            <div className="logo-icon"><LayoutDashboard size={20} /></div>
            <span>Fin<span>Dash</span></span>
          </div>
          <nav className="nav-list">
            <div className="nav-item active"><LayoutDashboard size={18}/> Dashboard</div>
            <div className="nav-item"><Wallet size={18}/> Wallet</div>
            <div className="nav-item"><Settings size={18}/> Settings</div>
          </nav>
        </div>
        <div className="sidebar-bottom">
          <button type="button" className="theme-pill" onClick={() => setTheme(p => p === 'dark' ? 'light' : 'dark')}>
              {theme.toUpperCase()} MODE
          </button>
          <div className="logout-btn"><LogOut size={18}/> <span>Sign Out</span></div>
        </div>
      </aside>

      <main className="content-area">
        <header className="main-header">
          <div className="filter-system">
            <div className="search-box">
              <Search size={18} />
              <input 
                type="text"
                placeholder="Search category..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)} 
              />
            </div>

            {role === 'admin' && (
              <div className="filter-select-wrapper">
                <Filter size={16} />
                <span className="filter-label">Filter:</span>
                <select className="glass-select" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                  <option value="all">All Items</option>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </div>
            )}
          </div>

          <div className="header-actions">
            <div className="role-pills">
              <button type="button" onClick={() => setRole('admin')} className={role === 'admin' ? 'active' : ''}>Admin</button>
              <button type="button" onClick={() => setRole('viewer')} className={role === 'viewer' ? 'active' : ''}>Viewer</button>
            </div>
            {role === 'admin' && (
              <button type="button" className="btn-primary" onClick={() => setShowModal(true)}>
                <Plus size={18}/> New Entry
              </button>
            )}
          </div>
        </header>

        <div className="stats-grid">
          <StatCard label="Net Balance" val={formatINR(totals.balance)} icon={<Wallet/>} />
          <StatCard label="Income" val={formatINR(totals.income)} icon={<ArrowUpCircle/>} variant="inc" />
          <StatCard label="Expenses" val={formatINR(totals.expenses)} icon={<ArrowDownCircle/>} variant="exp" />
        </div>

        <div className="dashboard-layout">
          <div className="left-col">
            <div className="glass-panel">
              <h3 className="panel-title"><TrendingUp size={18}/> Balance Trend</h3>
              <div className="chart-h">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorBal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis dataKey="date" hide />
                    <YAxis hide />
                    <Tooltip 
                      formatter={(v) => formatINR(v)} 
                      contentStyle={{background: 'var(--bg-card)', border: 'none', borderRadius: '12px', color: '#fff'}} 
                    />
                    <Area type="monotone" dataKey="balance" stroke="#6366f1" fill="url(#colorBal)" strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel mt-6">
              <div className="flex-between">
                <h3 className="panel-title">Recent Transactions</h3>
                <div className="sort-controls">
                  <button type="button" onClick={() => setSortConfig(p => ({key: 'amount', direction: p.direction === 'asc' ? 'desc' : 'asc'}))}>
                    <ArrowUpDown size={14}/> Sort Amount
                  </button>
                </div>
              </div>
              <div className="table-container">
                <table>
                  <thead>
                    <tr><th>Description</th><th>Date</th><th className="text-right">Value</th></tr>
                  </thead>
                  <tbody>
                    {processedTransactions.map(t => (
                      <tr key={t.id} className={`tx-bar-row ${t.type}`}>
                        <td>
                          <div className="tx-info-cell">
                            <span className="tx-name-bold">{t.category}</span>
                            <span className={`tx-badge ${t.type}`}>{t.type}</span>
                          </div>
                        </td>
                        <td className="tx-date-dim">{t.date}</td>
                        <td className={`tx-amount-bold ${t.type}`}>
                          {t.type === 'income' ? '+' : '-'}{formatINR(t.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="right-col">
            <div className="glass-panel">
              <h3 className="panel-title"><PieIcon size={18}/> Spending Distribution</h3>
              <div className="pie-h">
                <ResponsiveContainer width="100%" height="100%">
                  <RePie>
                    <Pie data={categoryData} innerRadius={60} outerRadius={80} paddingAngle={8} dataKey="value">
                      {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />)}
                    </Pie>
                    <Tooltip formatter={(v) => formatINR(v)} />
                  </RePie>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel mt-6">
              <h3 className="panel-title"><Lightbulb size={18}/> Smart Insights</h3>
              <div className="insights-box">
                <div className="insight-item">
                  <p>Savings Rate</p>
                  <h4>{totals.savingsRate}%</h4>
                  <div className="progress-bar">
                    <div className="fill" style={{width: `${totals.savingsRate}%`, transition: '0.3s'}}></div>
                  </div>
                </div>
                <div className="insight-item">
                  <p>Top Expense</p>
                  <h4>
                    {categoryData.length > 0 
                      ? [...categoryData].sort((a,b) => b.value - a.value)[0].name 
                      : 'N/A'}
                  </h4>
                </div>
              </div>
            </div>
          </div>
        </div>

        <footer className="app-footer">
          <p>© 2024 FinDash. Crafted with <Heart size={14} fill="#f43f5e" color="#f43f5e" /> for Screening Assignment.</p>
          <div className="footer-links">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Support</span>
          </div>
        </footer>

        {showModal && (
          <div className="modal-overlay">
            <div className="modal-box">
              <div className="modal-head">
                <h3>New Entry</h3>
                <X className="close-btn" onClick={() => setShowModal(false)} />
              </div>
              <form onSubmit={handleAdd}>
                <div className="input-group">
                  <label>Category</label>
                  <input type="text" required value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} />
                </div>
                <div className="input-group">
                  <label>Amount (₹)</label>
                  <input type="number" required value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} />
                </div>
                <div className="input-group">
                  <label>Type</label>
                  <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})}>
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
                <button type="submit" className="save-btn">Add to Ledger</button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

const StatCard = ({ label, val, icon, variant }) => (
  <div className={`stat-card ${variant || ''}`}>
    <div className="sc-icon-box">{icon}</div>
    <div className="sc-content">
      <span className="sc-label">{label}</span>
      <h2 className="sc-value">{val}</h2>
    </div>
  </div>
);

export default App;