import axios from "axios";

export const API_BASE = "http://localhost:8080/api";

const api = axios.create({ baseURL: API_BASE });

export const errMsg = (e) =>
    e.response?.data?.message || e.message || "Something went wrong";

export default api;