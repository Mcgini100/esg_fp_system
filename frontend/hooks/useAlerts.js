'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export function useAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_URL}/alerts`);
        
        if (response.data.success) {
          setAlerts(response.data.data);
        } else {
          setError(response.data.error);
        }
      } catch (err) {
        console.error('Error fetching alerts:', err);
        setError(err.message);
        // Set sample data for testing if API fails
        setAlerts([
          { _id: '1', type: 'critical', title: 'Test Alert', description: 'This is a test alert', bank: 'Test Bank', createdAt: new Date().toISOString() }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();
  }, []);

  return { alerts, loading, error };
}