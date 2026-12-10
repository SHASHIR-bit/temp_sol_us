import { useState, useEffect } from 'react';
import { messagesAPI } from '../../services/api';
import { HiOutlineMail, HiOutlineMailOpen, HiOutlineTrash, HiOutlineRefresh } from 'react-icons/hi';
import { toast } from 'react-toastify';

export default function AdminInbox() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('all'); // all | unread | read

  useEffect(() => { fetchMessages(); }, []);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await messagesAPI.getAll();
      setMessages(res.data.messages || []);
    } catch {
      toast.error('Failed to load messages');
    } finally { setLoading(false); }
  };

  const handleOpen = async (msg) => {
    setSelected(msg);
    if (!msg.isRead) {
      try {
        await messagesAPI.markRead(msg._id);
        setMessages(prev => prev.map(m => m._id === msg._id ? { ...m, isRead: true } : m));
      } catch { /* silent */ }
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this message?')) return;
    try {
      await messagesAPI.deleteMsg(id);
      setMessages(prev => prev.filter(m => m._id !== id));
      if (selected?._id === id) setSelected(null);
      toast.success('Message deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const filtered = messages.filter(m => {
    if (filter === 'unread') return !m.isRead;
    if (filter === 'read') return m.isRead;
    return true;
  });

  const unreadCount = messages.filter(m => !m.isRead).length;

  const fmt = (dateStr) => new Date(dateStr).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <div>
      {/* Page Header */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <HiOutlineMail size={28} />
            Inbox
            {unreadCount > 0 && (
              <span style={{ background: '#EF4444', color: '#fff', borderRadius: '20px', fontSize: '13px', fontWeight: 700, padding: '2px 10px' }}>
                {unreadCount} new
              </span>
            )}
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Messages submitted via the public contact form.</p>
        </div>
        <button onClick={fetchMessages} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: '8px', padding: '8px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-muted)' }}>
          <HiOutlineRefresh size={15} /> Refresh
        </button>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '20px', background: 'var(--bg-secondary)', borderRadius: '10px', padding: '4px', width: 'fit-content' }}>
        {[['all', 'All'], ['unread', 'Unread'], ['read', 'Read']].map(([val, label]) => (
          <button key={val} onClick={() => setFilter(val)} style={{
            border: 'none', borderRadius: '7px', padding: '6px 16px', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
            background: filter === val ? '#fff' : 'transparent',
            color: filter === val ? 'var(--primary)' : 'var(--text-muted)',
            boxShadow: filter === val ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
            transition: 'all 0.2s'
          }}>
            {label} {val === 'unread' && unreadCount > 0 ? `(${unreadCount})` : ''}
          </button>
        ))}
      </div>

      {/* Two-panel layout */}
      <div style={{ display: 'grid', gridTemplateColumns: selected ? '380px 1fr' : '1fr', gap: '20px', alignItems: 'start' }}>

        {/* Message List */}
        <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid var(--border)', overflow: 'hidden' }}>
          {loading ? (
            <div style={{ padding: '48px', textAlign: 'center' }}>
              <div className="spinner" style={{ margin: '0 auto' }} />
              <p style={{ marginTop: '12px', color: 'var(--text-muted)' }}>Loading messages...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: '48px', textAlign: 'center' }}>
              <HiOutlineMailOpen size={48} style={{ color: '#d1d5db', marginBottom: '12px' }} />
              <p style={{ color: 'var(--text-muted)', fontWeight: 500 }}>No messages here</p>
            </div>
          ) : (
            filtered.map((msg, i) => (
              <div
                key={msg._id}
                onClick={() => handleOpen(msg)}
                style={{
                  padding: '16px 20px',
                  borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none',
                  cursor: 'pointer',
                  background: selected?._id === msg._id ? '#EEF4FF' : msg.isRead ? '#fff' : '#FAFBFF',
                  borderLeft: selected?._id === msg._id ? '3px solid var(--primary)' : msg.isRead ? '3px solid transparent' : '3px solid #6366F1',
                  transition: 'background 0.15s',
                  display: 'flex',
                  gap: '12px',
                  alignItems: 'flex-start',
                }}
                onMouseEnter={e => { if (selected?._id !== msg._id) e.currentTarget.style.background = '#F8FAFC'; }}
                onMouseLeave={e => { if (selected?._id !== msg._id) e.currentTarget.style.background = msg.isRead ? '#fff' : '#FAFBFF'; }}
              >
                {/* Avatar */}
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '16px', flexShrink: 0 }}>
                  {msg.name.charAt(0).toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: msg.isRead ? 500 : 700, fontSize: '14px', color: '#1a1a2e', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {msg.name}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {new Date(msg.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                      <button onClick={(e) => handleDelete(msg._id, e)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: '2px', borderRadius: '4px', display: 'flex' }}
                        onMouseEnter={e => e.currentTarget.style.color = '#EF4444'}
                        onMouseLeave={e => e.currentTarget.style.color = '#9ca3af'}>
                        <HiOutlineTrash size={14} />
                      </button>
                    </div>
                  </div>
                  <p style={{ fontSize: '12px', color: '#6B7280', margin: '2px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {msg.email}
                  </p>
                  <p style={{ fontSize: '13px', color: '#6B7280', margin: '4px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: msg.isRead ? 400 : 500 }}>
                    {msg.message}
                  </p>
                  {!msg.isRead && (
                    <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: '#6366F1', marginTop: '6px' }} />
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Message Detail Panel */}
        {selected && (
          <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid var(--border)', padding: '32px', position: 'sticky', top: '20px' }}>
            {/* Sender info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
              <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '20px', flexShrink: 0 }}>
                {selected.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#1a1a2e' }}>{selected.name}</h3>
                <a href={`mailto:${selected.email}`} style={{ color: '#6366F1', fontSize: '14px', textDecoration: 'none' }}>{selected.email}</a>
              </div>
              <button onClick={() => setSelected(null)} style={{ marginLeft: 'auto', background: 'none', border: '1px solid var(--border)', borderRadius: '8px', padding: '6px 14px', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '13px' }}>✕ Close</button>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '20px', marginBottom: '20px' }}>
              <p style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#9ca3af', marginBottom: '10px' }}>Received</p>
              <p style={{ color: '#555', fontSize: '13px' }}>{fmt(selected.createdAt)}</p>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '20px' }}>
              <p style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#9ca3af', marginBottom: '12px' }}>Message</p>
              <p style={{ color: '#333', fontSize: '15px', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{selected.message}</p>
            </div>

            <div style={{ marginTop: '28px', display: 'flex', gap: '10px' }}>
              <a href={`mailto:${selected.email}?subject=Re: Your message to Solvency Inc`}
                style={{ background: 'linear-gradient(135deg, #003366, #00509E)', color: '#fff', border: 'none', borderRadius: '8px', padding: '10px 22px', fontWeight: 600, fontSize: '14px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <HiOutlineMail size={16} /> Reply via Email
              </a>
              <button onClick={(e) => handleDelete(selected._id, e)} style={{ background: '#FEE2E2', color: '#DC2626', border: 'none', borderRadius: '8px', padding: '10px 18px', fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}>
                <HiOutlineTrash size={15} /> Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
