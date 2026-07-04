import React from 'react';

const Loader = ({ text = 'Loading...' }) => (
  <div className="d-flex flex-column align-items-center justify-content-center py-5">
    <div className="spinner-border text-primary mb-2" role="status" />
    <span className="text-muted">{text}</span>
  </div>
);

export default Loader;
