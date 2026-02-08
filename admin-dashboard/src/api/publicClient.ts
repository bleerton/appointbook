import axios from 'axios';

// Public client without auth interceptor
// Used for public booking pages that don't require authentication
const publicClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export { publicClient };
