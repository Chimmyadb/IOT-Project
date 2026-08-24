import axios from "axios";

const api = axios.create({
    baseURL: "http://127.0.0.1:8000",
});

const clearSession = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");
};

const isAuthUrl = (url = "") => (
    url.includes("/water_quality/login/") ||
    url.includes("/water_quality/register/") ||
    url.includes("/water_quality/token/refresh/")
);

api.interceptors.request.use(

    (config) => {

        const token = localStorage.getItem("access");

        if (token && !isAuthUrl(config.url)) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;

    },

    (error) => Promise.reject(error)

);

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const refresh = localStorage.getItem("refresh");

        if (
            error.response?.status === 401 &&
            refresh &&
            originalRequest &&
            !originalRequest._retry &&
            !isAuthUrl(originalRequest.url)
        ) {
            originalRequest._retry = true;

            try {
                const response = await axios.post(
                    "http://127.0.0.1:8000/water_quality/token/refresh/",
                    { refresh }
                );

                localStorage.setItem("access", response.data.access);
                originalRequest.headers.Authorization = `Bearer ${response.data.access}`;

                return api(originalRequest);
            } catch (refreshError) {
                clearSession();
                window.location.href = "/";
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;
