import { useAuth } from '../context/AuthContext';

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function CommentItem({ comment, onDelete }) {
  const { user } = useAuth();
  const isAuthor = user && user.id === comment.author_id;

  return (
    <div className="comment-item" id={`comment-${comment.id}`}>
      <div className="comment-header">
        <div>
          <span className="comment-author">{comment.author_name}</span>
          <span className="comment-date" style={{ marginLeft: '0.75rem' }}>
            {formatDate(comment.created_at)}
          </span>
        </div>
        {isAuthor && (
          <button className="btn btn-danger btn-sm" onClick={() => onDelete(comment.id)}>
            Delete
          </button>
        )}
      </div>
      <p className="comment-content">{comment.content}</p>
    </div>
  );
}
