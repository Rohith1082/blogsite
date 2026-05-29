const express = require('express');
const db = require('../config/db');
const authenticate = require('../middleware/auth');
const { requireFields } = require('../middleware/validate');

const router = express.Router();

// ──────────────────────────────────
// GET /api/posts — List all posts
// ──────────────────────────────────
router.get('/', (req, res) => {
  try {
    const posts = db.prepare(`
      SELECT posts.id, posts.title, posts.excerpt, posts.created_at, posts.updated_at,
             users.id AS author_id, users.name AS author_name
      FROM posts
      JOIN users ON posts.author_id = users.id
      ORDER BY posts.created_at DESC
    `).all();

    res.json(posts);
  } catch (err) {
    console.error('Get posts error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ──────────────────────────────────
// GET /api/posts/:id — Single post
// ──────────────────────────────────
router.get('/:id', (req, res) => {
  try {
    const post = db.prepare(`
      SELECT posts.*, users.name AS author_name
      FROM posts
      JOIN users ON posts.author_id = users.id
      WHERE posts.id = ?
    `).get(req.params.id);

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    res.json(post);
  } catch (err) {
    console.error('Get post error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ──────────────────────────────────
// POST /api/posts — Create a post
// ──────────────────────────────────
router.post('/', authenticate, requireFields('title', 'content'), (req, res) => {
  try {
    const { title, content } = req.body;
    const excerpt = content.length > 200 ? content.substring(0, 200) + '...' : content;

    const result = db.prepare(
      'INSERT INTO posts (title, content, excerpt, author_id) VALUES (?, ?, ?, ?)'
    ).run(title, content, excerpt, req.user.id);

    const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(post);
  } catch (err) {
    console.error('Create post error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ──────────────────────────────────
// PUT /api/posts/:id — Update a post
// ──────────────────────────────────
router.put('/:id', authenticate, requireFields('title', 'content'), (req, res) => {
  try {
    const { title, content } = req.body;
    const { id } = req.params;

    const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.author_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only edit your own posts' });
    }

    const excerpt = content.length > 200 ? content.substring(0, 200) + '...' : content;

    db.prepare(
      'UPDATE posts SET title = ?, content = ?, excerpt = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
    ).run(title, content, excerpt, id);

    const updated = db.prepare('SELECT * FROM posts WHERE id = ?').get(id);
    res.json(updated);
  } catch (err) {
    console.error('Update post error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ──────────────────────────────────
// DELETE /api/posts/:id — Delete a post
// ──────────────────────────────────
router.delete('/:id', authenticate, (req, res) => {
  try {
    const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.author_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only delete your own posts' });
    }

    db.prepare('DELETE FROM posts WHERE id = ?').run(req.params.id);
    res.json({ message: 'Post deleted successfully' });
  } catch (err) {
    console.error('Delete post error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
