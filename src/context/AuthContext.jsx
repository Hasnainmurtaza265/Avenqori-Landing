import { createContext, useContext, useState } from "react";
import { api } from "../services/api";

const C = createContext(null);

function getSavedUser() {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get("logout") === "1") {
      localStorage.removeItem("avenqori-user");
      localStorage.removeItem("avenqori_token");
      url.searchParams.delete("logout");
      window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
      return null;
    }
    return JSON.parse(localStorage.getItem("avenqori-user")) || null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedUser);

  function persistSession(data) {
    if (data?.user && data?.token) {
      setUser(data.user);
      localStorage.setItem("avenqori-user", JSON.stringify(data.user));
      localStorage.setItem("avenqori_token", data.token);
    }
    return data?.user;
  }

  async function login(payload) {
    if (import.meta.env.VITE_AUTH_MODE === "api") {
      const r = await api.post("/auth/login", payload);
      return persistSession(r.data);
    }
    const demo = {
      name: payload.email.split("@")[0],
      email: payload.email,
      role: payload.role === "tutor" ? "trainer" : payload.role,
    };
    setUser(demo);
    localStorage.setItem("avenqori-user", JSON.stringify(demo));
    return demo;
  }

  async function signup(payload) {
    if (import.meta.env.VITE_AUTH_MODE === "api") {
      const r = await api.post("/auth/register", payload);
      persistSession(r.data);
      return r.data;
    }
    return { message: "Demo signup submitted. Connect the backend to create a real account." };
  }

  function logout() {
    setUser(null);
    localStorage.removeItem("avenqori-user");
    localStorage.removeItem("avenqori_token");
  }

  return <C.Provider value={{ user, login, signup, logout }}>{children}</C.Provider>;
}

export const useAuth = () => useContext(C);
