import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, role }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const normalized = user.role === "tutor" ? "trainer" : user.role;
  if (role && normalized !== role) {
    const target = normalized === "trainer"
      ? (import.meta.env.VITE_TRAINER_PORTAL_URL || "http://localhost:5175")
      : (import.meta.env.VITE_STUDENT_PORTAL_URL || "http://localhost:5174");
    window.location.replace(`${target}/?token=${encodeURIComponent(localStorage.getItem("avenqori_token") || "")}`);
    return null;
  }
  return children;
}
