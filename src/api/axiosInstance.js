import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL, // подгружается из .env
  withCredentials: true // если ты используешь куки (например, сессии или JWT в cookie)
});

export default axiosInstance;
