const configuredApiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3001/api')
    .replace(/\/+$/, '');
const API_URL = /\/api$/i.test(configuredApiUrl)
    ? configuredApiUrl
    : `${configuredApiUrl}/api`;

export const apiRequest = async (path, options = {}) => {
    const token = localStorage.getItem('auth-token');
    let response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            ...options,
            headers: {
                ...(options.body ? { 'Content-Type': 'application/json' } : {}),
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...options.headers
            },
            body: options.body ? JSON.stringify(options.body) : options.body
        });
    } catch (error) {
        if (error instanceof TypeError) {
            throw new Error('Unable to reach the backend. Check that it is running, MongoDB is reachable, and the API URL/CORS settings are correct.', { cause: error });
        }
        throw error;
    }

    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json')
        ? await response.json()
        : await response.text();
    if (!response.ok) {
        throw new Error(data.message || `Request failed (${response.status})`);
    }

    return data;
};
