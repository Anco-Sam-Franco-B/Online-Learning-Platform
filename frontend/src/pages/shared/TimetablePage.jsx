import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Plus, Edit, Trash2, Loader2, Clock, User2, MapPin } from 'lucide-react';
import { timetableService } from '../../services/timetableService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const HOURS = Array.from({ length: 12 }, (_, i) => `${i + 7}:00`);

const emptyEntry = {
  class_name: '',
  day_of_week: 0,
  start_time: '09:00',
  end_time: '10:00',
  subject: '',
  room: '',
};

export default function TimetablePage() {
  const { courseId } = useParams();
  const user = useAuthStore(s => s.user);
  const role = user?.roles?.[0] || 'student';
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [form, setForm] = useState({ ...emptyEntry });
  const [saving, setSaving] = useState(false);

  const canManage = role === 'super_admin' || role === 'admin';

  async function fetchEntries() {
    setLoading(true);
    try {
      let res;
      if (canManage || role === 'teacher') {
        res = await timetableService.list({ course_id: courseId });
      } else {
        res = await timetableService.mySchedule();
      }
      setEntries(res.data || []);
    } catch {
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchEntries(); }, [courseId]);

  function resetForm() {
    setForm({ ...emptyEntry });
    setEditingEntry(null);
    setShowForm(false);
  }

  function editEntry(entry) {
    setForm({
      class_name: entry.class_name || '',
      day_of_week: entry.day_of_week ?? 0,
      start_time: entry.start_time || '09:00',
      end_time: entry.end_time || '10:00',
      subject: entry.subject || '',
      room: entry.room || '',
    });
    setEditingEntry(entry);
    setShowForm(true);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        ...form,
        day_of_week: parseInt(form.day_of_week),
        course_id: courseId,
      };
      if (editingEntry) {
        await timetableService.update(editingEntry.id, data);
        toast.success('Entry updated');
      } else {
        await timetableService.create(data);
        toast.success('Entry added');
      }
      resetForm();
      fetchEntries();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save entry');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this timetable entry?')) return;
    try {
      await timetableService.remove(id);
      setEntries(entries.filter(e => e.id !== id));
      toast.success('Entry deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const grid = DAYS.map((_, di) => entries.filter(e => e.day_of_week === di));

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
            <Calendar className="w-6 h-6 text-primary-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Timetable</h1>
        </div>
        {canManage && (
          <button onClick={() => { resetForm(); setShowForm(!showForm); }} className="btn-primary flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" /> {showForm ? 'Cancel' : 'Add Entry'}
          </button>
        )}
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="card mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {editingEntry ? 'Edit Entry' : 'New Entry'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Class</label>
                <input value={form.class_name} onChange={e => setForm(f => ({ ...f, class_name: e.target.value }))} className="input-field" placeholder="e.g. Grade 10A" />
              </div>
              <div>
                <label className="label">Day</label>
                <select value={form.day_of_week} onChange={e => setForm(f => ({ ...f, day_of_week: e.target.value }))} className="input-field">
                  {DAYS.map((d, i) => <option key={i} value={i}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Start Time</label>
                <input type="time" value={form.start_time} onChange={e => setForm(f => ({ ...f, start_time: e.target.value }))} className="input-field" />
              </div>
              <div>
                <label className="label">End Time</label>
                <input type="time" value={form.end_time} onChange={e => setForm(f => ({ ...f, end_time: e.target.value }))} className="input-field" />
              </div>
              <div>
                <label className="label">Subject</label>
                <input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} className="input-field" placeholder="e.g. Mathematics" />
              </div>
              <div>
                <label className="label">Room</label>
                <input value={form.room} onChange={e => setForm(f => ({ ...f, room: e.target.value }))} className="input-field" placeholder="e.g. Room 201" />
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={resetForm} className="btn-secondary text-sm">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary text-sm flex items-center gap-1">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingEntry ? 'Update Entry' : 'Add Entry'}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {entries.length === 0 ? (
        <div className="text-center py-20">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No timetable entries yet</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="grid grid-cols-7 gap-3 min-w-[700px]">
            {DAYS.map((day, di) => (
              <div key={di}>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white text-center mb-2 pb-2 border-b border-gray-200 dark:border-gray-600">
                  {day}
                </h3>
                <div className="space-y-2">
                  {grid[di].length === 0 ? (
                    <p className="text-xs text-gray-400 text-center py-4">—</p>
                  ) : (
                    grid[di].map((entry, i) => (
                      <motion.div
                        key={entry.id}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03 }}
                        className="card p-3 text-sm relative group"
                      >
                        <div className="flex items-start gap-1 text-primary-600 font-medium mb-1">
                          <Clock className="w-3 h-3 mt-0.5 flex-shrink-0" />
                          <span>{entry.start_time?.slice(0, 5)} - {entry.end_time?.slice(0, 5)}</span>
                        </div>
                        <p className="font-semibold text-gray-900 dark:text-white text-sm">{entry.subject}</p>
                        {entry.class_name && (
                          <p className="text-xs text-gray-500">{entry.class_name}</p>
                        )}
                        <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                          <MapPin className="w-3 h-3" />
                          <span>{entry.room || 'N/A'}</span>
                        </div>
                        {entry.teacher_name && (
                          <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                            <User2 className="w-3 h-3" />
                            <span>{entry.teacher_name}</span>
                          </div>
                        )}
                        {canManage && (
                          <div className="absolute top-1 right-1 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => editEntry(entry)} className="p-1 text-gray-400 hover:text-primary-600">
                              <Edit className="w-3 h-3" />
                            </button>
                            <button onClick={() => handleDelete(entry.id)} className="p-1 text-gray-400 hover:text-red-600">
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </motion.div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
