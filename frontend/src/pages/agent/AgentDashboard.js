import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { complaintApi } from '../../api/complaintApi';
import { StatusBadge, PriorityBadge } from '../../components/Badges';
import Loader from '../../components/Loader';

const AgentDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const res = await complaintApi.getAll(params);
      setComplaints(res.data.complaints);
    } catch (err) {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const stats = {
    total: complaints.length,
    active: complaints.filter((c) => ['ASSIGNED', 'IN_PROGRESS'].includes(c.status)).length,
    resolved: complaints.filter((c) => ['RESOLVED', 'CLOSED'].includes(c.status)).length
  };

  return (
    <div className="container py-4">
      <h3 className="mb-4">My Assigned Complaints</h3>

      <div className="row g-3 mb-4">
        {[
          ['Total Assigned', stats.total, 'primary'],
          ['Active', stats.active, 'info'],
          ['Resolved', stats.resolved, 'success']
        ].map(([label, value, color]) => (
          <div className="col-6 col-md-4" key={label}>
            <div className={`card border-0 shadow-sm text-center bg-${color} text-white`}>
              <div className="card-body py-3">
                <h3 className="mb-0">{value}</h3>
                <small>{label}</small>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="d-flex justify-content-end mb-2">
        <select className="form-select w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {['ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED', 'CLOSED'].map((s) => (
            <option key={s} value={s}>
              {s.replace('_', ' ')}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Loader text="Loading complaints..." />
      ) : complaints.length === 0 ? (
        <div className="text-center text-muted py-5">
          <p className="fs-5">No complaints assigned to you yet.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle bg-white shadow-sm">
            <thead className="table-light">
              <tr>
                <th>Title</th>
                <th>Submitted By</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Assigned</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((c) => (
                <tr key={c._id}>
                  <td>{c.title}</td>
                  <td>{c.user?.name}</td>
                  <td>{c.category}</td>
                  <td><PriorityBadge priority={c.priority} /></td>
                  <td><StatusBadge status={c.status} /></td>
                  <td>{new Date(c.updatedAt).toLocaleDateString()}</td>
                  <td>
                    <Link to={`/complaints/${c._id}`} className="btn btn-sm btn-outline-primary">
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AgentDashboard;
