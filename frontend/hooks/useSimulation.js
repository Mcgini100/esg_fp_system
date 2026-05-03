'use client';

import { useState } from 'react';
import apiClient from '@/lib/api/client';

export function useSimulation() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const runSimulation = async (params) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiClient.post('/simulation', params);
      
      if (response.data.success) {
        setResult(response.data.data);
        return { success: true, data: response.data.data };
      } else {
        setError(response.data.error);
        return { success: false, error: response.data.error };
      }
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message;
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  return { runSimulation, result, loading, error };
}