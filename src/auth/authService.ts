import axios from 'axios';
import { BASE_URL } from '../config';
import { User } from '@/types';
import { toast } from 'sonner';

// ✅ Login function
export const login = async (email: string, password: string): Promise<User> => {
  const formData = new URLSearchParams();
  formData.append('username', email);
  formData.append('password', password);

  const response = await axios.post<{ access_token: string }>(`${BASE_URL}/users/login`, formData, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });

  const token = response.data.access_token;
  if (!token) throw new Error("Token not received");

  const userResponse = await axios.get<User>(`${BASE_URL}/users/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const user = userResponse.data;
  const currentUser = { ...user, token };
  localStorage.setItem("currentUser", JSON.stringify(currentUser));

  return currentUser;
};


// ✅ Register function

export const register = async (userData: any) => {
  try {
    const response = await fetch(`${BASE_URL}/users/signUp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });

    const data = await response.json();

    if (!response.ok) {
      const errorMessage = data.message || data.detail || "Registration failed";
      throw new Error(errorMessage);
    }

    return data;
  } catch (error) {
    console.error("❌ [authService] Registration error:", error);
    throw error;
  }
};


// ✅ Logout function
export const logout = (): void => {
  localStorage.removeItem('currentUser');
  delete axios.defaults.headers.common['Authorization'];
};
