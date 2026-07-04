import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { complaintApi } from '../api/complaintApi';
import { feedbackApi } from '../api/miscApi';
import { useAuth } from '../context/AuthContext';
import { StatusBadge, PriorityBadge } from '../components/Badges';
import ChatBox from '../components/ChatBox';
import Loader from '../components/Loader';

const STATUS_OPTIONS = ['ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED', 'CLOSED'];

const ComplaintDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusNote, setStatusNote] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [updating, setUpdating] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [feedbackForm, setFeedbackForm] = useState({ rating: 5, comment: '' });
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const fetchComplaint = useCallback(async () => {
    try {
      const res = await complaintApi.getById(id);
      setComplaint(res.data.complaint);
      setNewStatus(res.data.complaint.status);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load complaint');
      navigate(-1);
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  const fetchFeedback = useCallback(async () => {
    try {
      const res = await feedbackApi.getByComplaint(id);
      setFeedback(res.data.feedback);
    } catch (err) {
      // ignore
    }
  }, [id]);

  useEffect(() => {
    fetchComplaint();
    fetchFeedback();
  }, [fetchComplaint, fetchFeedback]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const res = await complaintApi.updateStatus(id, newStatus, statusNote);
      setComplaint(res.data.complaint);
      setStatusNote('');
      toast.success('Status updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this complaint?')) return;
    try {
      await complaintApi.remove(id);
      toast.success('Complaint deleted');
      navigate(-1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete complaint');
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setSubmittingFeedback(true);
    try {
      const res = await feedbackApi.submit({ complaintId: id, ...feedbackForm });
      setFeedback(res.data.feedback);
      toast.success('Thank you for your feedback!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit feedback');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  if (loading) return <Loader text="Loading complaint..." />;
  if (!complaint) return null;

  const isOwner = complaint.user._id === user._id;
  const isAssignedAgent = complaint.agent && complaint.agent._id === user._id;
  const isAdmin = user.role === 'ADMIN';
  const canUpdateStatus = isAssignedAgent || isAdmin;
  const canDelete = (isOwner && complaint.status === 'PENDING') || isAdmin;
  const chatDisabled = ['CLOSED', 'REJECTED'].includes(complaint.status) && !isAdmin;
  const canGiveFeedback = isOwner && ['RESOLVED', 'CLOSED'].includes(complaint.status) && !feedback;

  return (
    <div className="container py-4">
      <button className="btn btn-link ps-0 mb-2" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                <h4 className="mb-1">{complaint.title}</h4>
                <div className="d-flex gap-2">
                  <StatusBadge status={complaint.status} />
                  <PriorityBadge priority={complaint.priority} />
                </div>
              </div>
              <p className="text-muted small mb-3">
                Category: <strong>{complaint.category}</strong> &nbsp;|&nbsp; Submitted by{' '}
                <strong>{complaint.user.name}</strong> on {new Date(complaint.createdAt).toLocaleString()}
              </p>
              <p>{complaint.description}</p>

              {complaint.agent && (
                <p className="small text-muted mb-0">
                  Assigned agent: <strong>{complaint.agent.name}</strong> ({complaint.agent.department || 'General'})
                </p>
              )}

              {canDelete && (
                <button className="btn btn-sm btn-outline-danger mt-3" onClick={handleDelete}>
                  Delete Complaint
                </button>
              )}
            </div>
          </div>

          {canUpdateStatus && (
            <div className="card shadow-sm border-0 mb-4">
              <div className="card-body p-4">
                <h6 className="mb-3">Update Status</h6>
                <form onSubmit={handleStatusUpdate} className="row g-2">
                  <div className="col-md-5">
                    <select className="form-select" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s.replace('_', ' ')}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-5">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Note (optional)"
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                    />
                  </div>
                  <div className="col-md-2">
                    <button className="btn btn-primary w-100" disabled={updating}>
                      {updating ? 'Saving...' : 'Update'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="card shadow-sm border-0">
            <div className="card-body p-4">
              <h6 className="mb-3">Status History</h6>
              <ul className="list-group list-group-flush">
                {complaint.statusHistory.slice().reverse().map((h, idx) => (
                  <li key={idx} className="list-group-item d-flex justify-content-between flex-wrap">
                    <div>
                      <StatusBadge status={h.status} />{' '}
                      <span className="ms-2 small text-muted">{h.note}</span>
                    </div>
                    <span className="small text-muted">{new Date(h.changedAt).toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {canGiveFeedback && (
            <div className="card shadow-sm border-0 mt-4">
              <div className="card-body p-4">
                <h6 className="mb-3">Rate Your Experience</h6>
                <form onSubmit={handleFeedbackSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Rating</label>
                    <select
                      className="form-select w-auto"
                      value={feedbackForm.rating}
                      onChange={(e) => setFeedbackForm({ ...feedbackForm, rating: Number(e.target.value) })}
                    >
                      {[5, 4, 3, 2, 1].map((r) => (
                        <option key={r} value={r}>
                          {'⭐'.repeat(r)} ({r})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Comments</label>
                    <textarea
                      className="form-control"
                      rows={3}
                      value={feedbackForm.comment}
                      onChange={(e) => setFeedbackForm({ ...feedbackForm, comment: e.target.value })}
                    />
                  </div>
                  <button className="btn btn-primary" disabled={submittingFeedback}>
                    {submittingFeedback ? 'Submitting...' : 'Submit Feedback'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {feedback && (
            <div className="alert alert-success mt-4">
              You rated this resolution {'⭐'.repeat(feedback.rating)} — thank you for your feedback!
              {feedback.comment && <p className="mb-0 mt-1 fst-italic">"{feedback.comment}"</p>}
            </div>
          )}
        </div>

        <div className="col-lg-5">
          <ChatBox complaintId={id} disabled={chatDisabled} />
        </div>
      </div>
    </div>
  );
};

export default ComplaintDetail;
