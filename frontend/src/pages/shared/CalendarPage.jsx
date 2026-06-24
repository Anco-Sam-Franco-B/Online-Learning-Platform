import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, Clock, Trash2, Loader2 } from 'lucide-react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import api from '../../services/api';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';
import PageHeader from '../../components/ui/PageHeader';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';

const eventColors = {
  class: '#3b82f6',
  exam: '#ef4444',
  assignment: '#f97316',
  meeting: '#8b5cf6',
  reminder: '#22c55e',
  holiday: '#eab308',
};

const colorOptions = [
  { value: 'class', label: 'Class', color: '#3b82f6' },
  { value: 'exam', label: 'Exam', color: '#ef4444' },
  { value: 'assignment', label: 'Assignment', color: '#f97316' },
  { value: 'meeting', label: 'Meeting', color: '#8b5cf6' },
  { value: 'reminder', label: 'Reminder', color: '#22c55e' },
  { value: 'holiday', label: 'Holiday', color: '#eab308' },
];

export default function CalendarPage() {
  const user = useAuthStore(s => s.user);
  const role = user?.roles?.[0] || 'student';
  const calendarRef = useRef(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [dateRange, setDateRange] = useState({ start: null, end: null });
  const [form, setForm] = useState({
    title: '', description: '', type: 'class', start: '', end: '', color: 'class',
  });
  const [saving, setSaving] = useState(false);

  async function fetchEvents(start, end) {
    setLoading(true);
    try {
      const params = {};
      if (start) params.start = start.toISOString();
      if (end) params.end = end.toISOString();
      const res = await api.get('/calendar', { params });
      const data = res.data?.data || res.data || [];
      setEvents(data.map(e => ({
        id: e.id,
        title: e.title,
        start: e.start_time || e.start,
        end: e.end_time || e.end,
        backgroundColor: eventColors[e.type] || eventColors.class,
        borderColor: eventColors[e.type] || eventColors.class,
        extendedProps: { description: e.description, type: e.type, color: e.color || e.type },
      })));
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (dateRange.start) fetchEvents(dateRange.start, dateRange.end);
  }, [dateRange]);

  const handleDatesSet = (info) => {
    setDateRange({ start: info.start, end: info.end });
  };

  const handleDateClick = (info) => {
    setSelectedEvent(null);
    setForm({
      title: '', description: '', type: 'class', start: info.dateStr, end: info.dateStr, color: 'class',
    });
    setShowModal(true);
  };

  const handleEventClick = (info) => {
    const ev = info.event;
    setSelectedEvent(ev);
    setForm({
      title: ev.title,
      description: ev.extendedProps.description || '',
      type: ev.extendedProps.type || 'class',
      start: ev.startStr,
      end: ev.endStr || ev.startStr,
      color: ev.extendedProps.color || 'class',
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.start) {
      toast.error('Title and start date are required');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        type: form.type,
        start_time: form.start,
        end_time: form.end || form.start,
        color: form.color,
      };
      if (selectedEvent) {
        await api.put(`/calendar/${selectedEvent.id}`, payload);
        toast.success('Event updated');
      } else {
        await api.post('/calendar', payload);
        toast.success('Event created');
      }
      setShowModal(false);
      fetchEvents(dateRange.start, dateRange.end);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedEvent || !confirm('Delete this event?')) return;
    try {
      await api.delete(`/calendar/${selectedEvent.id}`);
      toast.success('Event deleted');
      setShowModal(false);
      fetchEvents(dateRange.start, dateRange.end);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <PageHeader title="Calendar" />

      {loading && events.length === 0 ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>
      ) : (
        <div className="card p-4">
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay',
            }}
            events={events}
            datesSet={handleDatesSet}
            dateClick={handleDateClick}
            eventClick={handleEventClick}
            height="auto"
            editable={false}
            selectable={true}
            dayMaxEvents={3}
            locale="en"
          />
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={selectedEvent ? 'Edit Event' : 'New Event'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Title *</label>
            <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="input-field" placeholder="Event title" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} className="input-field" placeholder="Optional description" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Type</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value, color: e.target.value })} className="input-field">
                {colorOptions.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Color</label>
              <select value={form.color} onChange={e => setForm({ ...form, color: e.target.value })} className="input-field">
                {colorOptions.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Start *</label>
              <input type="datetime-local" value={form.start} onChange={e => setForm({ ...form, start: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label">End</label>
              <input type="datetime-local" value={form.end} onChange={e => setForm({ ...form, end: e.target.value })} className="input-field" />
            </div>
          </div>
          <div className="flex items-center justify-between pt-2">
            {selectedEvent && (
              <button type="button" onClick={handleDelete} className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700">
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            )}
            <div className="flex gap-3 ml-auto">
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary text-sm">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary text-sm flex items-center gap-1">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {selectedEvent ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
