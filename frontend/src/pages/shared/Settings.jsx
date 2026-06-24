import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, Save } from 'lucide-react';
import useUIStore from '../../store/uiStore';
import { userService } from '../../services/userService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function Settings() {
  const user = useAuthStore(s => s.user);
  const setUser = useAuthStore(s => s.setUser);
  const darkMode = useUIStore(s => s.darkMode);
  const toggleDarkMode = useUIStore(s => s.toggleDarkMode);
  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await userService.update(user.id, {
        first_name: form.firstName,
        last_name: form.lastName,
      });
      setUser({ ...user, firstName: form.firstName, lastName: form.lastName });
      toast.success('Settings saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Settings</h1>

        <form onSubmit={handleSave} className="card space-y-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Profile</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">First Name</label>
              <input value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label">Last Name</label>
              <input value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} className="input-field" />
            </div>
          </div>
          <div>
            <label className="label">Email</label>
            <input value={form.email} disabled className="input-field bg-gray-50 dark:bg-gray-700" />
          </div>
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        <div className="card space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Appearance</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900 dark:text-white">Dark Mode</p>
              <p className="text-sm text-gray-500">Toggle dark mode theme</p>
            </div>
            <button onClick={toggleDarkMode}
              className={`w-14 h-7 rounded-full transition-colors relative ${
                darkMode ? 'bg-primary-600' : 'bg-gray-300'
              }`}>
              <div className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform flex items-center justify-center ${
                darkMode ? 'translate-x-7.5' : 'translate-x-0.5'
              }`}>
                {darkMode ? <Moon className="w-3 h-3 text-gray-700" /> : <Sun className="w-3 h-3 text-amber-500" />}
              </div>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
