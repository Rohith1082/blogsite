import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import CommentItem from '../components/CommentItem';

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentError, setCommentError] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  // Fetch post and comments
  useEffect(() => {
    async function fetchData() {
      try {
        const [postData, commentsData] = await Promise.all([
          api.get(`/posts/${id}`),
          api.get(`/posts/${id}/comments`),
        ]);
        setPost(postData);
        setComments(commentsData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  // Delete post
  async function handleDeletePost() {
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    try {
      await api.delete(`/posts/${id}`);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  // Add comment
  async function handleAddComment(e) {
    e.preventDefault();
    setCommentError('');

    if (!commentText.trim()) {
      setCommentError('Comment cannot be empty');
      return;
    }

    setSubmittingComment(true);

    try {
      const newComment = await api.post(`/posts/${id}/comments`, { content: commentText });
      setComments([...comments, newComment]);
      setCommentText('');
    } catch (err) {
      setCommentError(err.message);
    } finally {
      setSubmittingComment(false);
    }
  }

  // Delete comment
  async function handleDeleteComment(commentId) {
    try {
      await api.delete(`/posts/${id}/comments/${commentId}`);
      setComments(comments.filter((c) => c.id !== commentId));
    } catch (err) {
      setCommentError(err.message);
    }
  }

  if (loading) {
    return <div className="loading">Loading post</div>;
  }

  if (error) {
    return (
      <div className="page">
        <div className="container">
          <div className="error-message">{error}</div>
          <Link to="/" className="btn btn-secondary" style={{ marginTop: '1rem' }}>Back to Home</Link>
        </div>
      </div>
    );
  }

  if (!post) return null;

  const isAuthor = user && user.id === post.author_id;

  return (
    <div className="page" id="post-detail-page">
      <div className="container">
        {/* Post Header */}
        <div className="post-detail-header">
          <h1 className="post-detail-title">{post.title}</h1>
          <div className="post-detail-meta">
            <span>{post.author_name}</span>
            <span className="dot" />
            <span>{formatDate(post.created_at)}</span>
            {post.updated_at !== post.created_at && (
              <>
                <span className="dot" />
                <span>Updated {formatDate(post.updated_at)}</span>
              </>
            )}
          </div>
        </div>

        {/* Post Content */}
        <div className="post-detail-content">{post.content}</div>

        {/* Author Actions */}
        {isAuthor && (
          <div className="post-detail-actions">
            <Link to={`/edit/${post.id}`} className="btn btn-secondary">Edit Post</Link>
            <button className="btn btn-danger" onClick={handleDeletePost}>Delete Post</button>
          </div>
        )}

        {/* Comments Section */}
        <div className="comments-section">
          <h2 className="comments-title">
            Comments {comments.length > 0 && `(${comments.length})`}
          </h2>

          {/* Comment List */}
          {comments.length > 0 ? (
            <div className="comment-list">
              {comments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  onDelete={handleDeleteComment}
                />
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-6)' }}>
              No comments yet. Be the first to share your thoughts!
            </p>
          )}

          {/* Add Comment Form */}
          {user ? (
            <form className="comment-form" onSubmit={handleAddComment}>
              {commentError && <div className="error-message">{commentError}</div>}
              <textarea
                className="form-textarea"
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                id="comment-input"
              />
              <div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submittingComment}
                >
                  {submittingComment ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </form>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>
              <Link to="/login" style={{ color: 'var(--accent-start)' }}>Sign in</Link> to leave a comment.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
