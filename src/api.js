import axios from "axios";

export const API_BASE = "/api";

const api = axios.create({ baseURL: API_BASE });

export const errMsg = (e) => {
    if (e.response?.data?.message) return e.response.data.message;
    if (!e.response || e.response.status >= 500) {
        return "Cannot get a response from the backend. Check that Spring Boot is running on port 8080 and look at its console.";
    }
    return e.message || "Something went wrong";
};

export default api;