import { createMessengerClient } from 'messenger-kit/client';

const api = createMessengerClient({
    baseURL: import.meta.env.VITE_API_URL,
});

export default api;