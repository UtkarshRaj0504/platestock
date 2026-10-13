import client from '../api/client';
import { User, UserLogin, Token, UserCreate } from '../types';

export const authService = {
  login: async (data: UserLogin): Promise<Token> => {
    // OAuth2PasswordRequestForm expects 'username' (email) and 'password'
    const formData = new FormData();
    formData.append('username', data.email);
    formData.append('password', data.password);

    // Use client to post FormData
    // Let Axios set the correct content-type with boundary automatically.
    const response = await client.post<Token>('/auth/login', formData);
    return response.data;
  },
  getCurrentUser: async (): Promise<User> => {
    const response = await client.get<User>('/auth/me');
    return response.data;
  },
  register: async (data: UserCreate): Promise<User> => {
    const response = await client.post<User>('/auth/register', data);
    return response.data;
  }
};
