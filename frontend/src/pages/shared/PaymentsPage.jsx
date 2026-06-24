import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, DollarSign, Loader2, Plus } from 'lucide-react';
import { paymentService } from '../../services/paymentService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function PaymentsPage() {
  const user = useAuthStore(s => s.user);
  const role = user?.roles?.[0] || 'student';
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('usd');
  const [creating, setCreating] = useState(false);

  const isAdmin = role === 'super_admin' || role === 'admin';

  useEffect(() => {
    fetchPayments();
  }, []);

  async function fetchPayments() {
    setLoading(true);
    try {
      const res = isAdmin ? await paymentService.listAll() : await paymentService.history();
      setPayments(res.data || []);
    } catch {
      setPayments([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateIntent() {
    if (!amount || parseFloat(amount) <= 0) { toast.error('Enter a valid amount'); return; }
    setCreating(true);
    try {
      await paymentService.createIntent({ amount: parseFloat(amount), currency });
      toast.success('Payment intent created');
      setShowCreate(false);
      setAmount('');
      fetchPayments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create payment intent');
    } finally {
      setCreating(false);
    }
  }

  function getStatusBadge(status) {
    switch (status) {
      case 'completed': return 'badge-success';
      case 'pending': return 'badge-warning';
      case 'failed': return 'badge-danger';
      default: return 'badge-info';
    }
  }

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Payments</h1>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> New Payment
        </button>
      </div>

      {showCreate && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="card mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Create Payment Intent</h2>
          <div className="flex items-end gap-4">
            <div>
              <label className="label">Amount</label>
              <input type="number" min="0.01" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" className="input-field w-40" />
            </div>
            <div>
              <label className="label">Currency</label>
              <select value={currency} onChange={e => setCurrency(e.target.value)} className="input-field w-24">
                <option value="usd">USD</option>
                <option value="eur">EUR</option>
                <option value="gbp">GBP</option>
              </select>
            </div>
            <button onClick={handleCreateIntent} disabled={creating} className="btn-primary flex items-center gap-2">
              {creating && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Intent
            </button>
            <button onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
          </div>
        </motion.div>
      )}

      {payments.length === 0 ? (
        <div className="text-center py-20">
          <CreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No payments yet</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {payments.map((p, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="card flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {p.amount ? `$${parseFloat(p.amount).toFixed(2)}` : '—'} <span className="text-xs text-gray-400 uppercase">{p.currency || 'usd'}</span>
                  </p>
                  <p className="text-sm text-gray-500">{new Date(p.created_at || p.date).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {isAdmin && p.user && (
                  <span className="text-xs text-gray-500">{p.user.first_name} {p.user.last_name}</span>
                )}
                <span className={`text-xs ${getStatusBadge(p.status)}`}>{p.status}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
