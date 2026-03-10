import axios from 'axios';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.example.com',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor: attach Bearer token
api.interceptors.request.use(
    (config) => {
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('auth_token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor: handle 401
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            if (typeof window !== 'undefined') {
                localStorage.removeItem('auth_token');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

// ─── Attendance Endpoints ───────────────────────────────────────────────────

export const getAttendance = (params: {
    department_id: string;
    month: string; // "YYYY-MM"
}) => api.get('/attendance', { params });

export const postAttendance = (data: {
    department_id: string;
    employee_id: string;
    date: string;
    status_code: 'P' | 'A' | 'V' | 'M';
    ot_150: number;
    ot_200: number;
}) => api.post('/attendance', data);

export const approveBulk = (data: {
    department_id: string;
    month: string;
    action: 'approve' | 'reject';
    record_ids: string[];
}) => api.post('/approve-bulk', data);

export default api;
