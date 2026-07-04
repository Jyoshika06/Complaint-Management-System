import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { complaintApi } from '../../api/complaintApi';
import { StatusBadge, PriorityBadge } from '../../components/Badges';
import Loader from '../../components/Loader';

const AdminComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [assigningId, setAssigningId] = useState(null);
  const [selectedAgent, setSelectedAgent] = useState({});

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;
      const [complaintsRes, agentsRes] = await Promise.all([
        complaintApi.getAll(params),
        complaintApi.getAgentsList()
      ]);
      setComplaints(complaintsRes.data.complaints);
      setAgents(agentsRes.data.agents);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAssign = async (complaintId) => {
    const agentId = selectedAgent[complaintId];
    if (!agentId) {
      toast.error('Please select an agent first');
      return;
    }
    setAssigningId(complaintId);
    try {
      await complaintApi.assign(complaintId, agentId);
      toast.success('Complaint assigned successfully');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Assignment failed');
    } finally {
      setAssigningId(null);
    }
  };

  return (
    <div className="container py-4">
      <h3 className="mb-4">All Complaints</h3>

      <div className="row mb-3 g-2">
        <div className="col-md-4">
          <input
            type="text"
            className="form-control"
            placeholder="Search by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="col-md-3">
          <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            {['PENDING', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED', 'CLOSED'].map((s) => (
              <option key={s} value={s}>
                {s.replace('_', ' ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <Loader text="Loading complaints..." />
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle bg-white shadow-sm">
            <thead className="table-light">
              <tr>
                <th>Title</th>
                <th>User</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Agent</th>
                <th>Assign</th>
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
                  <td>{c.agent?.name || <span className="text-muted">Unassigned</span>}</td>
                  <td>
                    <div className="d-flex gap-1">
                      <select
                        className="form-select form-select-sm"
                        style={{ minWidth: '140px' }}
                        value={selectedAgent[c._id] || ''}
                        onChange={(e) => setSelectedAgent({ ...selectedAgent, [c._id]: e.target.value })}
                      >
                        <option value="">Select agent</option>
                        {agents.map((a) => (
                          <option key={a._id} value={a._id}>
                            {a.name} ({a.activeCount} active)
                          </option>
                        ))}
                      </select>
                      <button
                        className="btn btn-sm btn-primary"
                        disabled={assigningId === c._id}
                        onClick={() => handleAssign(c._id)}
                      >
                        Go
                      </button>
                    </div>
                  </td>
                  <td>
                    <Link to={`/complaints/${c._id}`} className="btn btn-sm btn-outline-secondary">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {complaints.length === 0 && <p className="text-center text-muted py-4">No complaints found.</p>}
        </div>
      )}
    </div>
  );
};

export default AdminComplaints;
