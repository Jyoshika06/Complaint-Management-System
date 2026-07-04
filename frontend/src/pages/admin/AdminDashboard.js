import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { analyticsApi } from '../../api/miscApi';
import { StatusBadge } from '../../components/Badges';
import Loader from '../../components/Loader';

const COLORS = ['#0d6efd', '#6f42c1', '#20c997', '#fd7e14', '#dc3545', '#6c757d'];

const AdminDashboard = () => {
  const [overview, setOverview] = useState(null);
  const [performance, setPerformance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [ovRes, perfRes] = await Promise.all([
          analyticsApi.getOverview(),
          analyticsApi.getAgentPerformance()
        ]);
        setOverview(ovRes.data.overview);
        setPerformance(perfRes.data.performance);
      } catch (err) {
        toast.error('Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Loader text="Loading analytics..." />;
  if (!overview) return null;

  const statusData = Object.entries(overview.statusCounts).map(([name, count]) => ({ name: name.replace('_', ' '), count }));
  const categoryData = Object.entries(overview.categoryCounts).map(([name, value]) => ({ name, value }));
  const trendData = overview.dailyTrend;

  return (
    <div className="container py-4">
      <h3 className="mb-4">Admin Analytics Dashboard</h3>

      <div className="row g-3 mb-4">
        {[
          ['Total Complaints', overview.totalComplaints, 'primary'],
          ['Total Users', overview.totalUsers, 'info'],
          ['Total Agents', overview.totalAgents, 'secondary'],
          ['Avg. Rating', overview.avgRating ?? 'N/A', 'success'],
          ['Avg. Resolution (hrs)', overview.avgResolutionHours ?? 'N/A', 'warning']
        ].map(([label, value, color]) => (
          <div className="col-6 col-md" key={label}>
            <div className={`card border-0 shadow-sm text-center bg-${color} text-white h-100`}>
              <div className="card-body py-3">
                <h4 className="mb-0">{value}</h4>
                <small>{label}</small>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-7">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-body">
              <h6 className="mb-3">Complaints Filed (Last 14 Days)</h6>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#0d6efd" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="col-lg-5">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-body">
              <h6 className="mb-3">Complaints by Category</h6>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={categoryData} dataKey="value" nameKey="name" outerRadius={90} label={({ name }) => name}>
                    {categoryData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-body">
              <h6 className="mb-3">Complaints by Status</h6>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={statusData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0d6efd" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-body">
              <h6 className="mb-3">Agent Performance</h6>
              <div className="table-responsive" style={{ maxHeight: 260, overflowY: 'auto' }}>
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Agent</th>
                      <th>Assigned</th>
                      <th>Resolved</th>
                      <th>Active</th>
                      <th>Avg. Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {performance.map((p) => (
                      <tr key={p._id}>
                        <td>{p.name}</td>
                        <td>{p.totalAssigned}</td>
                        <td>{p.resolved}</td>
                        <td>{p.active}</td>
                        <td>{p.avgRating ? p.avgRating.toFixed(1) + ' ⭐' : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-body">
          <h6 className="mb-3">Recent Complaints</h6>
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>Title</th>
                <th>User</th>
                <th>Agent</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {overview.recentComplaints.map((c) => (
                <tr key={c._id}>
                  <td>{c.title}</td>
                  <td>{c.user?.name}</td>
                  <td>{c.agent?.name || '—'}</td>
                  <td><StatusBadge status={c.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
