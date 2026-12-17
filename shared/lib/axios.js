import axios from "axios";
const instance = axios.create({ baseURL: "/" });
instance.interceptors.response.use(r => r, err => {
  if (err?.response?.status === 401 && typeof window !== "undefined") window.location.href = "/";
  return Promise.reject(err);
});
export default instance;
