import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar" id="navbar">
      <div className="container">
        <Link to="/" className="navbar-brand">Inkwell</Link>

        <div className="navbar-links">
          {user ? (
            <>
              <span className="navbar-user">Hi, {user.name}</span>
              <Link to="/create" className="btn btn-primary btn-sm">New Post</Link>
              <button onClick={handleLogout} className="btn-danger btn-sm">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
