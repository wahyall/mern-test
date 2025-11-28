import Axios from "axios";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

export interface LoginResponse {
  token: string;
  userId: string;
  email: string;
  sessionIndex: number;
}

export interface ScheduledEmail {
  _id?: string;
  email: string;
  date: string;
  description: string;
  status?: "pending" | "sent" | "failed";
  sentAt?: string;
}

const axios = Axios.create({
  baseURL: API_URL,
});

axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axios.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response.status === 401) {
      localStorage.removeItem("token");
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: async (email: string, password: string) => {
    const response = await axios.post("/auth/register", {
      email,
      password,
    });
    return response.data;
  },

  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await axios.post("/auth/login", {
      email,
      password,
    });
    return response.data;
  },

  logout: async (sessionIndex: number) => {
    const response = await axios.post("/auth/logout", { sessionIndex });
    return response.data;
  },
};

// Email API
export const emailAPI = {
  getAll: async (): Promise<ScheduledEmail[]> => {
    const response = await axios.get("/emails");
    return response.data;
  },

  getById: async (id: string): Promise<ScheduledEmail> => {
    const response = await axios.get(`/emails/${id}`);
    return response.data;
  },

  create: async (email: ScheduledEmail): Promise<ScheduledEmail> => {
    const response = await axios.post("/emails", email);
    return response.data;
  },

  update: async (
    id: string,
    email: ScheduledEmail
  ): Promise<ScheduledEmail> => {
    const response = await axios.put(`/emails/${id}`, email);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await axios.delete(`/emails/${id}`);
    return response.data;
  },

  send: async (id: string) => {
    const response = await axios.post(`/emails/${id}/send`);
    return response.data;
  },
};
