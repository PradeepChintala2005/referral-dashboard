import React from 'react';
import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <main className="not-found-box">
      <div className="not-found-code">404</div>
      <h1 className="not-found-title">Page not found</h1>
      
      <Link to="/" className="login-btn" style={{ display: 'inline-block', width: 'auto', textDecoration: 'none' }}>
        Back to dashboard
      </Link>
    </main>
  );
}

export default NotFound;
