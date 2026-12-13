import axios from 'axios';
import { API_BASE_URL } from '../config';

// Shared HTTP client for the backend. Feature API modules import this
// instead of hardcoding host/port.
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

export default apiClient;
