import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleHome = { USER: '/dashboard', AGENT: '/agent', ADMIN: '/admin' };

const Home = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <div>
      <section className="bg-primary text-white text-center py-5">
        <div className="container">
          <h1 className="fw-bold display-5">Online Complaint Registration & Management System</h1>
          <p className="lead mt-3 mx-auto" style={{ maxWidth: '700px' }}>
            A centralized platform to submit, track, and resolve complaints efficiently —
            with real-time updates and transparent communication between users, agents, and administrators.
          </p>
          {isAuthenticated ? (
            <Link to={roleHome[user.role]} className="btn btn-light btn-lg mt-3">
              Go to Dashboard
            </Link>
          ) : (
            <div className="mt-4 d-flex justify-content-center gap-3">
              <Link to="/register" className="btn btn-light btn-lg">
                Get Started
              </Link>
              <Link to="/login" className="btn btn-outline-light btn-lg">
                Login
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="container py-5">
        <div className="row text-center g-4">
          <div className="col-md-4">
            <div className="card h-100 shadow-sm border-0">
              <div className="card-body">
                <div className="fs-1 mb-2">📝</div>
                <h5 className="card-title">Submit & Track</h5>
                <p className="card-text text-muted">
                  Register complaints in seconds and track their progress in real time, from submission to resolution.
                </p>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card h-100 shadow-sm border-0">
              <div className="card-body">
                <div className="fs-1 mb-2">🤝</div>
                <h5 className="card-title">Direct Communication</h5>
                <p className="card-text text-muted">
                  Chat directly with the agent handling your complaint for faster, clearer resolution.
                </p>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card h-100 shadow-sm border-0">
              <div className="card-body">
                <div className="fs-1 mb-2">📊</div>
                <h5 className="card-title">Transparent Insights</h5>
                <p className="card-text text-muted">
                  Admins get full visibility into performance metrics, agent workloads, and resolution trends.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
