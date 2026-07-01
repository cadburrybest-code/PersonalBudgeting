import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { supabase } from './lib/supabaseClient';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Plus, 
  LogOut, 
  Lock, 
  CheckCircle, 
  AlertCircle,
  FolderPlus,
  Trash2,
  Calendar,
  DollarSign
} from 'lucide-react';

function Dashboard() {
  const { user, signOut, isMock } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form States
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [transactionDate, setTransactionDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  
  // Custom Category State
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState('expense');
  const [showAddCat, setShowAddCat] = useState(false);

  // Fetch categories & transactions
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      if (isMock) {
        // Load mock data
        const mockCategories = [
          { id: 'cat-1', name: 'Gaji Bulanan', type: 'income' },
          { id: 'cat-2', name: 'Makanan & Minuman', type: 'expense' },
          { id: 'cat-3', name: 'Transportasi', type: 'expense' },
          { id: 'cat-4', name: 'Investasi Saham', type: 'income' },
          { id: 'cat-5', name: 'Hiburan & Hobi', type: 'expense' },
        ];
        
        const mockTransactions = [
          { id: 'tx-1', amount: 12000000, type: 'income', category_id: 'cat-1', description: 'Gaji Bulan Juni 2026', transaction_date: '2026-06-01', created_at: new Date().toISOString() },
          { id: 'tx-2', amount: 45000, type: 'expense', category_id: 'cat-2', description: 'Makan siang nasi padang', transaction_date: '2026-06-02', created_at: new Date().toISOString() },
          { id: 'tx-3', amount: 200000, type: 'expense', category_id: 'cat-3', description: 'Isi bensin mobil', transaction_date: '2026-06-02', created_at: new Date().toISOString() },
          { id: 'tx-4', amount: 1500000, type: 'income', category_id: 'cat-4', description: 'Dividen berkala', transaction_date: '2026-06-03', created_at: new Date().toISOString() },
          { id: 'tx-5', amount: 350000, type: 'expense', category_id: 'cat-5', description: 'Nonton bioskop & jajan', transaction_date: '2026-06-03', created_at: new Date().toISOString() },
        ];
        
        setCategories(mockCategories);
        setTransactions(mockTransactions);
        if (mockCategories.length > 0) setCategoryId(mockCategories[1].id);
      } else {
        // Live Supabase integration
        try {
          // Fetch categories
          const { data: cats, error: catErr } = await supabase
            .from('categories')
            .select('*')
            .order('name');
          
          if (catErr) throw catErr;
          
          // Fetch transactions
          const { data: txs, error: txErr } = await supabase
            .from('transactions')
            .select('*')
            .order('transaction_date', { ascending: false });
            
          if (txErr) throw txErr;
          
          setCategories(cats || []);
          setTransactions(txs || []);
          if (cats && cats.length > 0) {
            setCategoryId(cats.find(c => c.type === 'expense')?.id || cats[0].id);
          }
        } catch (error) {
          console.error('Error fetching data from Supabase:', error.message);
        }
      }
      setLoading(false);
    }
    
    loadData();
  }, [isMock]);

  // Handle new transaction submission
  const handleAddTransaction = async (e) => {
    e.preventDefault();
    if (!amount || !categoryId) return;

    const numAmount = parseFloat(amount);
    const selectedCategory = categories.find(c => c.id === categoryId);

    const newTx = {
      amount: numAmount,
      type: selectedCategory?.type || type,
      category_id: categoryId,
      description,
      transaction_date: transactionDate,
      user_id: user.id
    };

    if (isMock) {
      const createdTx = {
        ...newTx,
        id: 'tx-' + Math.random().toString(36).substr(2, 9),
        created_at: new Date().toISOString()
      };
      setTransactions([createdTx, ...transactions]);
      // Clear fields
      setAmount('');
      setDescription('');
    } else {
      try {
        const { data, error } = await supabase
          .from('transactions')
          .insert([newTx])
          .select();
        
        if (error) throw error;
        if (data) {
          setTransactions([data[0], ...transactions]);
          setAmount('');
          setDescription('');
        }
      } catch (error) {
        alert('Error saving transaction: ' + error.message);
      }
    }
  };

  // Handle custom category creation
  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const newCat = {
      name: newCatName.trim(),
      type: newCatType,
      user_id: user.id
    };

    if (isMock) {
      const createdCat = {
        ...newCat,
        id: 'cat-' + Math.random().toString(36).substr(2, 9),
        created_at: new Date().toISOString()
      };
      setCategories([...categories, createdCat]);
      setCategoryId(createdCat.id);
      setNewCatName('');
      setShowAddCat(false);
    } else {
      try {
        const { data, error } = await supabase
          .from('categories')
          .insert([newCat])
          .select();
        
        if (error) throw error;
        if (data) {
          setCategories([...categories, data[0]]);
          setCategoryId(data[0].id);
          setNewCatName('');
          setShowAddCat(false);
        }
      } catch (error) {
        alert('Error creating category: ' + error.message);
      }
    }
  };

  // Handle transaction deletion
  const handleDeleteTransaction = async (id) => {
    if (!confirm('Apakah Anda yakin ingin menghapus transaksi ini?')) return;

    if (isMock) {
      setTransactions(transactions.filter(t => t.id !== id));
    } else {
      try {
        const { error } = await supabase
          .from('transactions')
          .delete()
          .eq('id', id);
        
        if (error) throw error;
        setTransactions(transactions.filter(t => t.id !== id));
      } catch (error) {
        alert('Error deleting transaction: ' + error.message);
      }
    }
  };

  // Compute stats
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const netBalance = totalIncome - totalExpense;

  // Format currency
  const formatIDR = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Top Banner Alert for Supabase Integration Status */}
      <div className={`glass-card`} style={{ 
        borderLeft: isMock ? '4px solid var(--warning)' : '4px solid var(--success)',
        background: isMock ? 'rgba(245, 158, 11, 0.05)' : 'rgba(16, 185, 129, 0.05)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        padding: '1.25rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {isMock ? (
            <AlertCircle style={{ color: 'var(--warning)', flexShrink: 0 }} size={24} />
          ) : (
            <CheckCircle style={{ color: 'var(--success)', flexShrink: 0 }} size={24} />
          )}
          <div>
            <h4 style={{ fontSize: '1rem', marginBottom: '0.15rem' }}>
              {isMock ? 'Running in Mock Developer Mode' : 'Connected to Live Supabase'}
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {isMock 
                ? 'Silakan konfigurasi kredensial proyek Supabase Anda di berkas .env untuk mengaktifkan database PostgreSQL persisten.'
                : 'Aplikasi Anda aktif terhubung ke klaster database Postgres dan memvalidasi otentikasi sesi via RLS.'}
            </p>
          </div>
        </div>
        <div className={`badge ${isMock ? 'badge-expense' : 'badge-income'}`}>
          {isMock ? 'Boilerplate Preview' : 'Production-Ready'}
        </div>
      </div>

      {/* Main Grid Metrics */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
        gap: '1.5rem' 
      }}>
        {/* Metric 1: Net Flow */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ 
            background: 'rgba(139, 92, 246, 0.1)', 
            color: 'var(--accent-purple)', 
            padding: '1rem', 
            borderRadius: 'var(--radius-md)' 
          }}>
            <Wallet size={28} />
          </div>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Sisa Saldo (Net Cash Flow)</p>
            <h2 style={{ fontSize: '1.8rem', marginTop: '0.1rem', color: netBalance >= 0 ? 'var(--text-primary)' : 'var(--danger)' }}>
              {formatIDR(netBalance)}
            </h2>
          </div>
        </div>

        {/* Metric 2: Income */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ 
            background: 'var(--success-glow)', 
            color: 'var(--success)', 
            padding: '1rem', 
            borderRadius: 'var(--radius-md)' 
          }}>
            <TrendingUp size={28} />
          </div>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Pemasukan Bulan Ini</p>
            <h2 style={{ fontSize: '1.8rem', marginTop: '0.1rem', color: 'var(--success)' }}>
              {formatIDR(totalIncome)}
            </h2>
          </div>
        </div>

        {/* Metric 3: Expense */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ 
            background: 'var(--danger-glow)', 
            color: 'var(--danger)', 
            padding: '1rem', 
            borderRadius: 'var(--radius-md)' 
          }}>
            <TrendingDown size={28} />
          </div>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Pengeluaran Bulan Ini</p>
            <h2 style={{ fontSize: '1.8rem', marginTop: '0.1rem', color: 'var(--danger)' }}>
              {formatIDR(totalExpense)}
            </h2>
          </div>
        </div>
      </div>

      {/* Main Section Grid: Input Form & Recent Transactions */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', 
        gap: '2rem' 
      }}>
        
        {/* Left Side: Forms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Card Form Transaction */}
          <div className="glass-card">
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Plus size={20} className="gradient-text" /> Tambah Transaksi
            </h3>
            <form onSubmit={handleAddTransaction}>
              <div className="form-group">
                <label className="form-label">Nominal (Rp)</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="number"
                    required
                    placeholder="Contoh: 50000"
                    className="form-input"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    style={{ paddingLeft: '2.5rem' }}
                  />
                  <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>Rp</span>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Kategori</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <select 
                    className="form-select"
                    value={categoryId}
                    onChange={(e) => {
                      const selected = categories.find(c => c.id === e.target.value);
                      setCategoryId(e.target.value);
                      if (selected) setType(selected.type);
                    }}
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name} ({cat.type === 'income' ? 'Masuk' : 'Keluar'})
                      </option>
                    ))}
                  </select>
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    title="Tambah Kategori Kustom"
                    onClick={() => setShowAddCat(!showAddCat)}
                    style={{ padding: '0.75rem' }}
                  >
                    <FolderPlus size={18} />
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Tanggal Transaksi</label>
                <input 
                  type="date"
                  required
                  className="form-input"
                  value={transactionDate}
                  onChange={(e) => setTransactionDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Deskripsi Opsional</label>
                <input 
                  type="text"
                  placeholder="Keterangan tambahan..."
                  className="form-input"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                <Plus size={18} /> Catat Transaksi
              </button>
            </form>
          </div>

          {/* Card Form Custom Category (Toggleable) */}
          {showAddCat && (
            <div className="glass-card fade-in" style={{ border: '1px solid rgba(139, 92, 246, 0.3)' }}>
              <h3 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FolderPlus size={20} style={{ color: 'var(--accent-purple)' }} /> Kategori Baru
              </h3>
              <form onSubmit={handleAddCategory}>
                <div className="form-group">
                  <label className="form-label">Nama Kategori</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="Contoh: Makanan, Belanja, Hiburan" 
                    className="form-input"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tipe Kategori</label>
                  <select 
                    className="form-select"
                    value={newCatType}
                    onChange={(e) => setNewCatType(e.target.value)}
                  >
                    <option value="expense">Pengeluaran (Cash Outflow)</option>
                    <option value="income">Pemasukan (Cash Inflow)</option>
                  </select>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                    Simpan Kategori
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => setShowAddCat(false)}
                  >
                    Batal
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Right Side: Charts & Recent Transactions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Visual Cash Flow Indicator */}
          <div className="glass-card">
            <h3 style={{ marginBottom: '1rem' }}>Rasio Arus Kas</h3>
            {transactions.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Belum ada data untuk kalkulasi grafik.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
                <div style={{ display: 'flex', justifySelf: 'space-between', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--success)' }}>Masuk ({totalIncome ? Math.round((totalIncome / (totalIncome + totalExpense)) * 100) : 0}%)</span>
                  <span style={{ color: 'var(--danger)' }}>Keluar ({totalExpense ? Math.round((totalExpense / (totalIncome + totalExpense)) * 100) : 0}%)</span>
                </div>
                
                {/* Horizontal Progress Ratio Bar */}
                <div style={{ 
                  height: '12px', 
                  width: '100%', 
                  background: 'var(--danger)', 
                  borderRadius: '9999px',
                  overflow: 'hidden',
                  display: 'flex'
                }}>
                  <div style={{ 
                    height: '100%', 
                    width: `${totalIncome ? (totalIncome / (totalIncome + totalExpense)) * 100 : 0}%`, 
                    background: 'var(--success)',
                    transition: 'var(--transition-smooth)'
                  }} />
                </div>
                
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '0.25rem' }}>
                  Semakin tinggi rasio hijau (Masuk), semakin sehat arus kas bulanan Anda.
                </p>
              </div>
            )}
          </div>

          {/* Transactions List */}
          <div className="glass-card" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ marginBottom: '1.25rem' }}>5 Transaksi Terakhir</h3>
            
            {loading ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Memuat data...</div>
            ) : transactions.length === 0 ? (
              <div style={{ padding: '3rem 1.5rem', textAlign: 'center', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                <Wallet size={40} style={{ opacity: 0.3 }} />
                <div>
                  <p style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Belum Ada Transaksi</p>
                  <p style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>Catat pengeluaran atau pemasukan pertama Anda sekarang!</p>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                {transactions.slice(0, 5).map((tx) => {
                  const cat = categories.find(c => c.id === tx.category_id);
                  return (
                    <div key={tx.id} className="transaction-row">
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        <span style={{ fontWeight: '600', fontSize: '0.95rem' }}>
                          {tx.description || cat?.name || 'Transaksi'}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          <span className={`badge ${tx.type === 'income' ? 'badge-income' : 'badge-expense'}`} style={{ padding: '0.05rem 0.4rem', fontSize: '0.65rem' }}>
                            {cat?.name || tx.type}
                          </span>
                          <span>•</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Calendar size={12} /> {tx.transaction_date}
                          </span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ 
                          fontWeight: '700', 
                          fontSize: '1.1rem',
                          color: tx.type === 'income' ? 'var(--success)' : 'var(--text-primary)' 
                        }}>
                          {tx.type === 'income' ? '+' : '-'}{formatIDR(tx.amount)}
                        </span>
                        <button 
                          className="btn" 
                          onClick={() => handleDeleteTransaction(tx.id)}
                          style={{ 
                            padding: '0.4rem', 
                            background: 'transparent', 
                            color: 'var(--text-muted)',
                            borderRadius: 'var(--radius-sm)'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.color = 'var(--danger)'}
                          onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}

function AuthScreen() {
  const { signIn, signUp, isMock } = useAuth();
  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoading(true);

    try {
      if (isSignUpMode) {
        const { error } = await signUp(email, password, fullName);
        if (error) throw error;
        alert('Registrasi berhasil! Silakan login (atau langsung masuk jika mock).');
        setIsSignUpMode(false);
      } else {
        const { error } = await signIn(email, password);
        if (error) throw error;
      }
    } catch (err) {
      setAuthError(err.message || 'Terjadi kesalahan otentikasi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in" style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '70vh' 
    }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '420px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ 
            background: 'var(--accent-gradient)', 
            width: '50px', 
            height: '50px', 
            borderRadius: 'var(--radius-md)', 
            display: 'inline-flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: 'white',
            marginBottom: '1rem',
            boxShadow: 'var(--shadow-glow)'
          }}>
            <Lock size={24} />
          </div>
          <h2>{isSignUpMode ? 'Daftar Akun Baru' : 'Masuk ke BudgetMaster'}</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            {isMock 
              ? 'Mode Demo: Masukkan data apa saja untuk mensimulasikan otentikasi.' 
              : 'Gunakan kredensial terotentikasi Supabase Anda.'}
          </p>
        </div>

        {authError && (
          <div style={{ 
            background: 'var(--danger-glow)', 
            color: 'var(--danger)', 
            border: '1px solid rgba(239, 68, 68, 0.2)',
            padding: '0.75rem 1rem', 
            borderRadius: 'var(--radius-md)', 
            fontSize: '0.85rem',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <AlertCircle size={16} />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isSignUpMode && (
            <div className="form-group">
              <label className="form-label">Nama Lengkap</label>
              <input 
                type="text" 
                required 
                placeholder="Contoh: Budi Santoso" 
                className="form-input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email</label>
            <input 
              type="email" 
              required 
              placeholder="nama@email.com" 
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Kata Sandi</label>
            <input 
              type="password" 
              required 
              placeholder="••••••••" 
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={loading}
          >
            {loading ? 'Memproses...' : isSignUpMode ? 'Daftar Sekarang' : 'Masuk'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>
            {isSignUpMode ? 'Sudah punya akun? ' : 'Belum punya akun? '}
          </span>
          <button 
            onClick={() => {
              setIsSignUpMode(!isSignUpMode);
              setAuthError('');
            }}
            style={{ 
              background: 'transparent', 
              border: 'none', 
              color: 'var(--accent-cyan)', 
              fontWeight: 600, 
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            {isSignUpMode ? 'Masuk di sini' : 'Daftar di sini'}
          </button>
        </div>
      </div>
    </div>
  );
}

function MainApp() {
  const { user, loading, signOut } = useAuth();

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh',
        fontFamily: 'var(--font-body)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ 
            border: '3px solid rgba(139, 92, 246, 0.1)', 
            borderTop: '3px solid var(--accent-purple)', 
            borderRadius: '50%', 
            width: '40px', 
            height: '40px', 
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem auto'
          }} />
          <p style={{ color: 'var(--text-secondary)' }}>Memuat Sesi Keamanan...</p>
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Premium Navbar */}
      <header style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '3rem',
        paddingBottom: '1.5rem',
        borderBottom: '1px solid var(--border-color)'
      }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="gradient-text">BudgetMaster</span>
            <span style={{ fontSize: '0.75rem', verticalAlign: 'middle', background: 'rgba(255,255,255,0.06)', padding: '0.2rem 0.5rem', borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)' }}>SaaS MVP</span>
          </h1>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
            Logical Tenant Isolation via PostgreSQL RLS
          </p>
        </div>

        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ textAlign: 'right', display: 'none', md: 'block' }}>
              <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>{user.user_metadata?.full_name || 'User'}</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {user.id.substring(0, 13)}...</p>
            </div>
            <button onClick={signOut} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
              <LogOut size={16} /> Keluar
            </button>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main style={{ flexGrow: 1 }}>
        {user ? <Dashboard /> : <AuthScreen />}
      </main>

      {/* Footer */}
      <footer style={{ 
        marginTop: '5rem', 
        paddingTop: '1.5rem', 
        borderTop: '1px solid var(--border-color)', 
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: '0.8rem'
      }}>
        <p>&copy; 2026 BudgetMaster SaaS. Built with React + Vite + Supabase Postgres RLS.</p>
        <p style={{ marginTop: '0.25rem', fontSize: '0.75rem' }}>Sistem Keamanan Multi-Tenant Logical Isolation Terjamin.</p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
