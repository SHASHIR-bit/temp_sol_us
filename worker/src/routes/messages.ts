import { Hono } from 'hono';
import type { AppHonoEnv } from '../types';
import { adminOnly, protect } from '../middleware/auth';
import { mapMessage } from '../db/mappers';
import { newId } from '../utils/crypto';

const messageRoutes = new Hono<AppHonoEnv>();

// Public contact form submission
messageRoutes.post('/', async (c) => {
  try {
    const body = await c.req.json<{ name?: string; email?: string; message?: string }>();
    const name = String(body?.name || '').trim();
    const email = String(body?.email || '').trim();
    const message = String(body?.message || '').trim();

    if (!name || !email || !message) {
      return c.json({ message: 'Name, email and message are required' }, 400);
    }

    const id = newId();
    const nowIso = new Date().toISOString();

    await c.env.DB.prepare(
      'INSERT INTO messages (id, name, email, message, is_read, read_at, created_at, updated_at) VALUES (?, ?, ?, ?, 0, NULL, ?, ?)'
    )
      .bind(id, name, email, message, nowIso, nowIso)
      .run();

    return c.json({ message: 'Message sent successfully', id }, 201);
  } catch (err) {
    console.error(JSON.stringify({ message: 'create message error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

// Admin endpoints
messageRoutes.get('/', protect, adminOnly, async (c) => {
  try {
    const res = await c.env.DB.prepare('SELECT * FROM messages ORDER BY created_at DESC').all<Record<string, unknown>>();
    const messages = (res.results || []).map(mapMessage);
    const unreadCount = messages.filter((m) => !m.isRead).length;
    return c.json({ messages, unreadCount });
  } catch (err) {
    console.error(JSON.stringify({ message: 'get messages error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

messageRoutes.patch('/:id/read', protect, adminOnly, async (c) => {
  try {
    const id = c.req.param('id');
    const existing = await c.env.DB.prepare('SELECT id FROM messages WHERE id = ? LIMIT 1').bind(id).first();
    if (!existing) return c.json({ message: 'Message not found' }, 404);

    const nowIso = new Date().toISOString();
    await c.env.DB.prepare('UPDATE messages SET is_read = 1, read_at = ?, updated_at = ? WHERE id = ?')
      .bind(nowIso, nowIso, id)
      .run();

    const updated = await c.env.DB.prepare('SELECT * FROM messages WHERE id = ? LIMIT 1')
      .bind(id)
      .first<Record<string, unknown>>();
    return c.json(mapMessage(updated!));
  } catch (err) {
    console.error(JSON.stringify({ message: 'mark read error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

messageRoutes.delete('/:id', protect, adminOnly, async (c) => {
  try {
    const id = c.req.param('id');
    await c.env.DB.prepare('DELETE FROM messages WHERE id = ?').bind(id).run();
    return c.json({ message: 'Deleted successfully' });
  } catch (err) {
    console.error(JSON.stringify({ message: 'delete message error', error: err instanceof Error ? err.message : String(err) }));
    return c.json({ message: 'Server error' }, 500);
  }
});

export default messageRoutes;
