// src/services/api.js
// Axios-based API client for FastBox backend

import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
});

// ── Upload ─────────────────────────────────────────────────
/**
 * Upload a JSON file to the backend.
 * Returns parsed + normalized data with session_id.
 */
export const uploadJSON = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const res = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};

// ── Simulation ─────────────────────────────────────────────
/**
 * Run delivery simulation with parsed data.
 * add_delays: boolean — whether to include random delivery delays
 */
export const runSimulation = async (parsedData, addDelays = true) => {
  const res = await api.post('/simulate', {
    data: parsedData,
    add_delays: addDelays,
  });
  return res.data;
};

// ── Reports ────────────────────────────────────────────────
export const downloadReportJSON = (sessionId) => {
  window.open(`${BASE_URL}/report/download?session_id=${sessionId}`, '_blank');
};

export const downloadReportCSV = async (simulationResult) => {
  const res = await api.post('/report/csv', simulationResult, {
    responseType: 'blob',
  });
  const url = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'fastbox_report.csv');
  document.body.appendChild(link);
  link.click();
  link.remove();
};

export default api;
