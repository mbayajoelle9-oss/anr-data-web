import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Ajoute le token JWT à chaque requête
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("conadesi_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Déconnexion automatique sur 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem("conadesi_token")) {
      localStorage.removeItem("conadesi_token");
      localStorage.removeItem("conadesi_user");
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

// Construit l'URL d'un média : absolue (Cloudinary) telle quelle,
// relative (/uploads/...) préfixée par l'origine de l'API.
const ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api$/, "");
export function mediaUrl(file) {
  if (!file) return "";
  return /^https?:\/\//.test(file) ? file : `${ORIGIN}${file}`;
}

// Extrait un message d'erreur lisible
export function apiError(err) {
  return (
    err?.response?.data?.message ||
    err?.message ||
    "Une erreur est survenue. Réessayez."
  );
}

export default api;
