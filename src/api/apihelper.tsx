import axios from 'axios';
import { Product, User, Category, Coupon } from '../types';
// import { BASE_URL } from '../config';
const BASE_URL = "http://127.0.0.1:8000/api/v1";

// Generate auth header with token
export const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: `Bearer ${token}`, // ✅ MUST be exactly like this
  };
};



// ---------------------------
// PUBLIC APIs
// ---------------------------

export const products = async (): Promise<Product[]> => {
  const res = await axios.get<Product[]>(`${BASE_URL}/product/list`);
  return res.data;
};

export const coupons = async (): Promise<Coupon[]> => {
  const res = await axios.get<Coupon[]>(`${BASE_URL}/coupon`);
  return res.data;
};

// ---------------------------
// ADMIN Product Management
// ---------------------------

export const createProduct = async (data: FormData) => {
  const res = await axios.post(`${BASE_URL}/product/create`, data, {
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
};

export const updateProduct = async (id: string, data: FormData) => {
  const res = await axios.put(`${BASE_URL}/product/update/${id}`, data, {
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
};

export const deleteProduct = async (id: string) => {
  const res = await axios.delete(`${BASE_URL}/product/delete/${id}`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

// ---------------------------
// Category APIs
// ---------------------------

export const getCategories = async (): Promise<Category[]> => {
  const res = await axios.get<Category[]>(`${BASE_URL}/cat/list`);
  return res.data;
};

// ---------------------------
// User APIs
// ---------------------------

// ✅ Corrected users export
export const users = async (): Promise<User[]> => {
  const res = await axios.get<User[]>(`${BASE_URL}/users/users`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};
export const registerUser = async (userData: any) => {
  const res = await axios.post(`${BASE_URL}/auth/register`, userData);
  return res.data; // { user, token } expected
};

export const loginUser = async (credentials: { email: string; password: string }) => {
  const res = await axios.post(`${BASE_URL}/auth/login`, credentials);
  return res.data; // { user, token } expected
};

// TODO: You can also add login, signUp, getCurrentUser, etc., if needed
