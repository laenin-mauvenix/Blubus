import axios from "axios";

const api = axios.create({
  //baseURL: process.env.REACT_APP_API_BASE_URL || "/api",
  baseURL: process.env.REACT_APP_API_BASE_URL || "http://localhost:3001/api",
  withCredentials: true, // optional
});
export default api;

