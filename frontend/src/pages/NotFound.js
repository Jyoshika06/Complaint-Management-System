import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="container text-center py-5">
    <h1 className="display-1 fw-bold text-primary">404</h1>
    <p className="fs-5 text-muted">Page not found.</p>
    <Link to="/" className="btn btn-primary mt-3">
      Go Home
    </Link>
  </div>
);

export default NotFound;
