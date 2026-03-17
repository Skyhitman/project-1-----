import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const fetchDashboardState = async () => {
    const { data } = await apiClient.get('/state/current');
    return data;
};

// Add other API methods as needed
