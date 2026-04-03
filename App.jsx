import React, { useState, useMemo } from 'react';
import { 
  LayoutDashboard, Wallet, ArrowUpCircle, ArrowDownCircle, 
  Plus, Search, Filter, UserShield, Eye 
} from 'lucide-react';

// --- MOCK DATA ---
const INITIAL_DATA = [
  { id: 1, date: '2024-05-01', amount: 4500, category: 'Salary', type: 'income' },
  { id: 2, date: '2024-05-02', amount: 120, category: 'Food', type: 'expense' },
  { id: 3, date: '2024-05-03', amount: 80, category: 'Transport', type: 'expense' },
  { id: 4, date: '2024-05-05', amount: 200, category: 'Shopping', type: 'expense' },
  { id: 5, date: '2024-05-07', amount: 1200, category: 'Freelance', type: 'income' },
];

const App = () => {
  const [transactions, setTransactions] = useState(INITIAL_DATA);
  const [role, setRole] = useState('admin'); // 'admin' or 'viewer'
  const [search, setSearch] = useState('');

  // --- CALCULATIONS (Insights) ---
  const totals = useMemo(() => {
    const income = transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
    const expenses = transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
    return { income, expenses, balance: income - expenses };
  }, [transactions]);

  const highestExpense = useMemo(() => {
    const exp = transactions.filter(t => t.type === 'expense');
    return exp.length ? Math.max(...exp.map(t => t.amount)) : 0;
  }, [transactions]);

  // --- HANDLERS ---
  const filteredTransactions = transactions.filter(t => 
    t.category.toLowerCase().includes(search.toLowerCase())
  );

  const addTransaction = () => {
    if (role !== 'admin') return;
    const newTx = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      amount: Math.floor(Math.random() * 500) + 1,
      category: 'Misc',
      type: 'expense'
    };
    setTransactions([newTx, ...transactions]);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-900">
      {/* HEADER & ROLE SWITCHER */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <LayoutDashboard className="text-blue-600" /> FinanceDash
          </h1>
          <p className="text-slate-500">Welcome back, {role === 'admin' ? 'Admin' : 'Viewer'}</p>
        </div>
        
        <div className="flex items-center gap-3 bg-white p-2 rounded-lg shadow-sm border border-slate-200">
          <span className="text-sm font-medium px-2">Role:</span>
          <button 
            onClick={() => setRole('admin')}
            className={`flex items-center gap-1 px-3 py-1 rounded-md text-sm transition ${role === 'admin' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100'}`}
          >
            <UserShield size={16} /> Admin
          </button>
          <button 
            onClick={() => setRole('viewer')}
            className={`flex items-center gap-1 px-3 py-1 rounded-md text-sm transition ${role === 'viewer' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100'}`}
          >
            <Eye size={16} /> Viewer
          </button>
        </div>
      </header>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card title="Total Balance" value={`$${totals.balance}`} icon={<Wallet className="text-blue-500" />} />
        <Card title="Total Income" value={`$${totals.income}`} icon={<ArrowUpCircle className="text-emerald-500" />} color="text-emerald-600" />
        <Card title="Total Expenses" value={`$${totals.expenses}`} icon={<ArrowDownCircle className="text-rose-500" />} color="text-rose-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* TRANSACTIONS SECTION */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h2 className="font-semibold text-lg">Recent Transactions</h2>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search category..." 
                  className="pl-10 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              {role === 'admin' && (
                <button 
                  onClick={addTransaction}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition"
                >
                  <Plus size={18} /> Add
                </button>
              )}
            </div>
          </div>
          
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Type</th>
                <th className="px-6 py-4 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTransactions.map(t => (
                <tr key={t.id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4 text-sm">{t.date}</td>
                  <td className="px-6 py-4 text-sm font-medium">{t.category}</td>
                  <td className="px-6 py-4 text-sm capitalize">
                    <span className={`px-2 py-1 rounded-full text-xs ${t.type === 'income' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {t.type}
                    </span>
                  </td>
                  <td className={`px-6 py-4 text-sm font-bold text-right ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {t.type === 'income' ? '+' : '-'}${t.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredTransactions.length === 0 && (
            <div className="p-12 text-center text-slate-400">No transactions found.</div>
          )}
        </div>

        {/* INSIGHTS PANEL */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="font-semibold text-lg mb-4">Quick Insights</h2>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-xs text-blue-600 font-bold uppercase mb-1">Highest Expense</p>
                <p className="text-2xl font-bold text-blue-900">${highestExpense}</p>
              </div>
              <div className="p-4 bg-amber-50 rounded-lg">
                <p className="text-xs text-amber-600 font-bold uppercase mb-1">Savings Rate</p>
                <p className="text-2xl font-bold text-amber-900">
                  {((totals.balance / totals.income) * 100).toFixed(1)}%
                </p>
              </div>
            </div>
          </div>
          
          {/* Note for Candidate: In a real app, use Recharts here */}
          <div className="bg-slate-900 p-6 rounded-xl shadow-sm text-white">
            <h2 className="font-semibold text-lg mb-2">Pro Tip</h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Based on your "Food" spending this week, you could save $40 by switching to meal prep. 
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- SUB-COMPONENTS ---
const Card = ({ title, value, icon, color = "text-slate-900" }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex justify-between items-start">
    <div>
      <p className="text-sm text-slate-500 mb-1 font-medium">{title}</p>
      <h3 className={`text-2xl font-bold ${color}`}>{value}</h3>
    </div>
    <div className="p-3 bg-slate-50 rounded-lg">{icon}</div>
  </div>
);

export default App;