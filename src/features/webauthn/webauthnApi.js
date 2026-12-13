import apiClient from '../../lib/apiClient';

export const registerFidoUser = (data) => apiClient.post('/registration/user', data);
