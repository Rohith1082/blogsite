import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    async function fetchPosts() {
      try {
        const data = await api.get('/posts');
        setPosts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchPosts();
  }, []);

  if (loading) {
    return <div className="loading">Loading posts</div>;
  }

  return (
    <div className="page" id="home-page">
      <div className="container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Latest Posts</h1>
            <p className="page-subtitle">Thoughts, stories, and ideas</p>
          </div>
          {user && (
            <Link to="/create" className="btn btn-primary">Write a Post</Link>
          )}
        </div>

        {error && <div className="error-message">{error}</div>}

        {posts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">✍️</div>
            <p className="empty-state-text">No posts yet. Be the first to write one!</p>
            {user && (
              <Link to="/create" className="btn btn-primary">Create Your First Post</Link>
            )}
          </div>
        ) : (
          <div className="post-list">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
