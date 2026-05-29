const express = require('express');
const db = require('../config/db');
const authenticate = require('../middleware/auth');
const { requireFields } = require('../middleware/validate');

const router = express.Router({ mergeParams: true });

// ──────────────────────────────────
// GET /api/posts/:postId/comments
// ──────────────────────────────────
router.get('/', (req, res) => {
  try {
    const comments = db.prepare(`
      SELECT comments.*, users.name AS author_name
      FROM comments
      JOIN users ON comments.author_id = users.id
      WHERE comments.post_id = ?
      ORDER BY comments.created_at ASC
    `).all(req.params.postId);

    res.json(comments);
  } catch (err) {
    console.error('Get comments error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ──────────────────────────────────
// POST /api/posts/:postId/comments
// ──────────────────────────────────
router.post('/', authenticate, requireFields('content'), (req, res) => {
  try {
    const { postId } = req.params;
    const { content } = req.body;

    // Check if post exists
    const post = db.prepare('SELECT id FROM posts WHERE id = ?').get(postId);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const result = db.prepare(
      'INSERT INTO comments (content, post_id, author_id) VALUES (?, ?, ?)'
    ).run(content, postId, req.user.id);

    const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(result.lastInsertRowid);
    comment.author_name = req.user.name;

    res.status(201).json(comment);
  } catch (err) {
    console.error('Create comment error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ──────────────────────────────────
// DELETE /api/posts/:postId/comments/:id
// ──────────────────────────────────
router.delete('/:id', authenticate, (req, res) => {
  try {
    const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(req.params.id);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });
    if (comment.author_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only delete your own comments' });
    }

    db.prepare('DELETE FROM comments WHERE id = ?').run(req.params.id);
    res.json({ message: 'Comment deleted successfully' });
  } catch (err) {
    console.error('Delete comment error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
