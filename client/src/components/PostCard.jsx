import { Link } from 'react-router-dom';

// Format a date string to a readable format
function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function PostCard({ post }) {
  return (
    <Link to={`/posts/${post.id}`} className="card post-card" id={`post-card-${post.id}`}>
      <h2 className="post-card-title">{post.title}</h2>
      <div className="post-card-meta">
        <span>{post.author_name}</span>
        <span className="dot" />
        <span>{formatDate(post.created_at)}</span>
      </div>
      <p className="post-card-excerpt">{post.excerpt}</p>
    </Link>
  );
}
