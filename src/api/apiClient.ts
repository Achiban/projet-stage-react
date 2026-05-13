import axios from 'axios';
import type { AxiosError, AxiosInstance } from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_REACT_APP_API_URL ||
  'http://localhost:8080';

const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.message === 'Network Error') {
      return Promise.reject(
        new Error(
          "Impossible de joindre l'API Spring Boot. Verifiez que le backend est demarre et que l'URL API est correcte.",
        ),
      );
    }

    if (error.code === 'ECONNABORTED') {
      return Promise.reject(new Error("Le serveur met trop de temps a repondre."));
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
