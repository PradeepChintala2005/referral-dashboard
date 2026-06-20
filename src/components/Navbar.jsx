import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';

function Navbar() {
  const navigate = useNavigate();

  function handleLogout() {
    Cookies.remove('jwt_token');
    navigate('/login');
  }

  return (
    <header className="nav-bar">
      <Link to="/" className="logo" aria-label="Go to dashboard home">
        Go Business
      </Link>
      
      <div className="nav-links">
        <NavLink to="/" className="nav-link" end>
          Try For Free
        </NavLink>
        
        <button onClick={handleLogout} className="logout-btn" type="button">
          Log out
        </button>
      </div>
    </header>
  );
}

export default Navbar;
