import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, Lock, Bell, Save, Loader2 } from 'lucide-react';
import api from '../../services/api';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';
import PageHeader from '../../components/ui/PageHeader';

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

export default function ProfilePage() {
  const user = useAuthStore(s => s.user);
  const setUser = useAuthStore(s => s.setUser);
  const role = user?.roles?.[0] || 'student';

  const [profile, setProfile] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [password, setPassword] = useState({ current: '', newPass: '', confirm: '' });
  const [notifications, setNotifications] = useState({
    email: user?.notification_channels?.email ?? true,
    sms: user?.notification_channels?.sms ?? false,
    push: user?.notification_channels?.push ?? true,
    in_app: user?.notification_channels?.in_app ?? true,
  });
  const [saving, setSaving] = useState({ profile: false, password: false, notifications: false });

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(s => ({ ...s, profile: true }));
    try {
      const res = await api.put(`/users/${user.id}/profile`, profile);
      setUser({ ...user, firstName: profile.firstName, lastName: profile.lastName, phone: profile.phone });
      toast.success('Profile saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(s => ({ ...s, profile: false }));
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (password.newPass !== password.confirm) { toast.error('Passwords do not match'); return; }
    if (!passwordRegex.test(password.newPass)) {
      toast.error('Password must be at least 8 characters with uppercase, lowercase, and a number');
      return;
    }
    setSaving(s => ({ ...s, password: true }));
    try {
      await api.put(`/users/${user.id}/password`, {
        current_password: password.current,
        new_password: password.newPass,
      });
      toast.success('Password changed');
      setPassword({ current: '', newPass: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    } finally {
      setSaving(s => ({ ...s, password: false }));
    }
  };

  const handleNotifSave = async () => {
    setSaving(s => ({ ...s, notifications: true }));
    try {
      await api.put(`/users/${user.id}/notifications`, { channels: notifications });
      toast.success('Notification preferences saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(s => ({ ...s, notifications: false }));
    }
  };

  const toggleNotif = (key) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader title="Profile" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="card">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
              <User className="w-8 h-8 text-primary-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Avatar</h2>
              <p className="text-sm text-gray-500">Profile picture</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-2xl font-bold text-gray-500">
              {profile.firstName?.[0]}{profile.lastName?.[0]}
            </div>
            <label className="btn-secondary text-sm cursor-pointer">
              Upload Photo
              <input type="file" accept="image/*" className="hidden" onChange={() => toast.success('Avatar upload is a placeholder')} />
            </label>
          </div>
        </div>

        <form onSubmit={handleProfileSave} className="card space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <User className="w-5 h-5 text-primary-500" /> Basic Info
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">First Name</label>
              <input value={profile.firstName} onChange={e => setProfile({ ...profile, firstName: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label">Last Name</label>
              <input value={profile.lastName} onChange={e => setProfile({ ...profile, lastName: e.target.value })} className="input-field" />
            </div>
          </div>
          <div>
            <label className="label">Email</label>
            <div className="flex items-center gap-2 input-field bg-gray-50 dark:bg-gray-700 text-gray-500">
              <Mail className="w-4 h-4" />
              <span>{profile.email}</span>
            </div>
          </div>
          <div>
            <label className="label">Phone</label>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-gray-400" />
              <input value={profile.phone} onChange={e => setProfile({ ...profile, phone: e.target.value })} className="input-field flex-1" placeholder="+1234567890" />
            </div>
          </div>
          <button type="submit" disabled={saving.profile} className="btn-primary flex items-center gap-2 text-sm">
            {saving.profile && <Loader2 className="w-4 h-4 animate-spin" />}
            <Save className="w-4 h-4" /> Save Profile
          </button>
        </form>

        <form onSubmit={handlePasswordSave} className="card space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Lock className="w-5 h-5 text-primary-500" /> Change Password
          </h2>
          <div>
            <label className="label">Current Password</label>
            <input type="password" value={password.current} onChange={e => setPassword({ ...password, current: e.target.value })} className="input-field" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">New Password</label>
              <input type="password" value={password.newPass} onChange={e => setPassword({ ...password, newPass: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input type="password" value={password.confirm} onChange={e => setPassword({ ...password, confirm: e.target.value })} className="input-field" />
            </div>
          </div>
          <p className="text-xs text-gray-400">Minimum 8 characters, at least one uppercase, one lowercase, and one number.</p>
          <button type="submit" disabled={saving.password} className="btn-primary flex items-center gap-2 text-sm">
            {saving.password && <Loader2 className="w-4 h-4 animate-spin" />}
            <Lock className="w-4 h-4" /> Change Password
          </button>
        </form>

        <div className="card space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary-500" /> Notification Channels
          </h2>
          <div className="space-y-3">
            {[
              { key: 'email', label: 'Email' },
              { key: 'sms', label: 'SMS' },
              { key: 'push', label: 'Push Notifications' },
              { key: 'in_app', label: 'In-App Notifications' },
            ].map(n => (
              <label key={n.key} className="flex items-center justify-between py-2">
                <span className="text-gray-700 dark:text-gray-300">{n.label}</span>
                <button
                  type="button"
                  onClick={() => toggleNotif(n.key)}
                  className={`w-11 h-6 rounded-full transition-colors relative ${notifications[n.key] ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                >
                  <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${notifications[n.key] ? 'translate-x-5.5' : 'translate-x-0.5'}`} />
                </button>
              </label>
            ))}
          </div>
          <button onClick={handleNotifSave} disabled={saving.notifications} className="btn-primary flex items-center gap-2 text-sm">
            {saving.notifications && <Loader2 className="w-4 h-4 animate-spin" />}
            <Save className="w-4 h-4" /> Save Preferences
          </button>
        </div>
      </motion.div>
    </div>
  );
}
