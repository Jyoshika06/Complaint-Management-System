import React, { createContext, useContext, useState, useCallback } from 'react';
import { complaintApi } from '../api/complaintApi';

const ComplaintContext = createContext(null);

export const ComplaintProvider = ({ children }) => {
  const [complaints, setComplaints] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(false);

  const fetchComplaints = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const res = await complaintApi.getAll(params);
      setComplaints(res.data.complaints);
      setPagination({ page: res.data.page, pages: res.data.pages, total: res.data.total });
      return res.data;
    } finally {
      setLoading(false);
    }
  }, []);

  const value = { complaints, pagination, loading, fetchComplaints, setComplaints };

  return <ComplaintContext.Provider value={value}>{children}</ComplaintContext.Provider>;
};

export const useComplaints = () => {
  const ctx = useContext(ComplaintContext);
  if (!ctx) throw new Error('useComplaints must be used within a ComplaintProvider');
  return ctx;
};
