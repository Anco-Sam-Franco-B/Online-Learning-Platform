import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Send, User, Loader2, ArrowLeft } from 'lucide-react';
import { messageService } from '../../services/messageService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function Messages() {
  const user = useAuthStore(s => s.user);
  const [conversations, setConversations] = useState([]);
  const [activeThread, setActiveThread] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    messageService.listConversations()
      .then(res => setConversations(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function openThread(conversation) {
    setActiveThread(conversation);
    messageService.getThread(conversation.other_user_id)
      .then(res => setMessages(res.data || []))
      .catch(() => setMessages([]));
  }

  async function handleSend(e) {
    e.preventDefault();
    if (!newMessage.trim() || !activeThread) return;
    setSending(true);
    try {
      await messageService.send({
        receiver_id: activeThread.other_user_id,
        content: newMessage,
      });
      setMessages([...messages, {
        id: Date.now(),
        sender_id: user.id,
        content: newMessage,
        created_at: new Date().toISOString(),
      }]);
      setNewMessage('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send');
    } finally {
      setSending(false);
    }
  }

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;

  return (
    <div className="flex h-[calc(100vh-8rem)] -m-4 lg:-m-8">
      <div className={`w-full lg:w-80 border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex flex-col ${activeThread ? 'hidden lg:flex' : 'flex'}`}>
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5" /> Messages
          </h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="text-center py-20 text-gray-500">No conversations yet</div>
          ) : (
            conversations.map((c, i) => (
              <button key={i} onClick={() => openThread(c)}
                className={`w-full p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700 ${
                  activeThread?.other_user_id === c.other_user_id ? 'bg-primary-50 dark:bg-primary-900/20' : ''
                }`}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-primary-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {c.other_user_name || `User #${c.other_user_id}`}
                    </p>
                    <p className="text-xs text-gray-500 truncate">{c.last_message || ''}</p>
                  </div>
                  {c.unread_count > 0 && (
                    <span className="w-5 h-5 rounded-full bg-primary-600 text-white text-xs flex items-center justify-center">{c.unread_count}</span>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      <div className={`flex-1 flex flex-col bg-gray-50 dark:bg-gray-900 ${!activeThread ? 'hidden lg:flex' : 'flex'}`}>
        {!activeThread ? (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>Select a conversation</p>
            </div>
          </div>
        ) : (
          <>
            <div className="p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center gap-3">
              <button onClick={() => setActiveThread(null)} className="lg:hidden text-gray-500">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                <User className="w-4 h-4 text-primary-600" />
              </div>
              <span className="font-medium text-gray-900 dark:text-white">{activeThread.other_user_name || `User #${activeThread.other_user_id}`}</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 && <p className="text-center text-gray-400 py-10">No messages yet. Say hello!</p>}
              {messages.map((m) => (
                <div key={m.id} className={`flex ${m.sender_id === user.id ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] p-3 rounded-2xl ${
                    m.sender_id === user.id
                      ? 'bg-primary-600 text-white rounded-br-sm'
                      : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-sm shadow-sm'
                  }`}>
                    <p className="text-sm">{m.content}</p>
                    <p className={`text-xs mt-1 ${m.sender_id === user.id ? 'text-primary-200' : 'text-gray-400'}`}>
                      {m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSend} className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
              <div className="flex gap-2">
                <input value={newMessage} onChange={e => setNewMessage(e.target.value)}
                  placeholder="Type a message..." className="input-field flex-1" />
                <button type="submit" disabled={sending || !newMessage.trim()}
                  className="btn-primary px-4 flex items-center gap-2">
                  {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
