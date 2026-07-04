import React, { useEffect, useRef, useState, useCallback } from 'react';
import { complaintApi } from '../api/complaintApi';
import { useAuth } from '../context/AuthContext';

const POLL_INTERVAL_MS = 4000;

const ChatBox = ({ complaintId, disabled }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const bottomRef = useRef(null);
  const pollRef = useRef(null);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await complaintApi.getMessages(complaintId);
      setMessages(res.data.messages);
    } catch (err) {
      // silent fail on poll - avoid spamming errors
    } finally {
      setLoaded(true);
    }
  }, [complaintId]);

  useEffect(() => {
    fetchMessages();
    pollRef.current = setInterval(fetchMessages, POLL_INTERVAL_MS);
    return () => clearInterval(pollRef.current);
  }, [fetchMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    try {
      const res = await complaintApi.sendMessage(complaintId, text.trim());
      setMessages((prev) => [...prev, res.data.message]);
      setText('');
    } catch (err) {
      // keep text in input on failure
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header bg-white">
        <strong>💬 Conversation</strong>
        <span className="text-muted small ms-2">(updates automatically every few seconds)</span>
      </div>
      <div className="card-body" style={{ height: '320px', overflowY: 'auto', background: '#f8f9fa' }}>
        {!loaded ? (
          <p className="text-muted small">Loading messages...</p>
        ) : messages.length === 0 ? (
          <p className="text-muted small text-center mt-4">No messages yet. Say hello 👋</p>
        ) : (
          messages.map((m) => {
            const isMine = m.sender?._id === user._id || m.sender === user._id;
            return (
              <div key={m._id} className={`d-flex mb-2 ${isMine ? 'justify-content-end' : 'justify-content-start'}`}>
                <div
                  className={`p-2 rounded-3 ${isMine ? 'bg-primary text-white' : 'bg-white border'}`}
                  style={{ maxWidth: '75%' }}
                >
                  <div className="small fw-bold" style={{ opacity: 0.8 }}>
                    {isMine ? 'You' : m.sender?.name || 'User'}{' '}
                    <span className="badge bg-secondary bg-opacity-50 ms-1">{m.senderRole}</span>
                  </div>
                  <div>{m.text}</div>
                  <div className={`small text-end ${isMine ? 'text-white-50' : 'text-muted'}`} style={{ fontSize: '0.7rem' }}>
                    {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>
      <div className="card-footer bg-white">
        <form onSubmit={handleSend} className="d-flex gap-2">
          <input
            type="text"
            className="form-control"
            placeholder={disabled ? 'Chat is closed for this complaint' : 'Type a message...'}
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={disabled || sending}
          />
          <button className="btn btn-primary" type="submit" disabled={disabled || sending || !text.trim()}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatBox;
