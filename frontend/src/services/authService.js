import api from "./api";

const register = async (userData) => {
  const response = await api.post("/auth/register", userData);

  if (response.data.token) {
    localStorage.setItem("notes_token", response.data.token);
    localStorage.setItem(
      "notes_user",
      JSON.stringify(response.data.user)
    );
  }

  return response.data;
};

const login = async (userData) => {
  const response = await api.post("/auth/login", userData);

  if (response.data.token) {
    localStorage.setItem("notes_token", response.data.token);
    localStorage.setItem(
      "notes_user",
      JSON.stringify(response.data.user)
    );
  }

  return response.data;
};

const logout = () => {
  localStorage.removeItem("notes_token");
  localStorage.removeItem("notes_user");
};

const getCurrentUser = async () => {
  const response = await api.get("/users/me");

  return response.data;
};

const authService = {
  register,
  login,
  logout,
  getCurrentUser,
};

export default authService;