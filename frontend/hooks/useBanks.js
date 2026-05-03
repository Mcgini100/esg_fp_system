'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export function useBanks() {
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBanks = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_URL}/banks`);
        
        if (response.data.success) {
          setBanks(response.data.data);
        } else {
          setError(response.data.error);
        }
      } catch (err) {
        console.error('Error fetching banks:', err);
        setError(err.message);
        // Set sample data for testing if API fails
        setBanks([
          { _id: '1', name: 'Stanbic Zimbabwe', esg: 12, roa: 2.8, npl: 2.1, status: 'low', scores: [1,1,1,1,1,1,1,1,1,1,1,1], assets: 1400 },
          { _id: '2', name: 'Nedbank Zimbabwe', esg: 12, roa: 2.6, npl: 2.4, status: 'low', scores: [1,1,1,1,1,1,1,1,1,1,1,1], assets: 900 },
          { _id: '3', name: 'FBC Bank', esg: 11.86, roa: 2.4, npl: 3.1, status: 'low', scores: [1,1,1,1,1,1,1,1,1,0,1,1], assets: 1100 },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchBanks();
  }, []);

  return { banks, loading, error };
}