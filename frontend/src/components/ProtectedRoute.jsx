import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { FullAreaLoading } from "./AdminLoading";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <FullAreaLoading label="Checking admin session" />;
  }

  return user ? children : <Navigate to="/admin/login" replace />;
}

export default ProtectedRoute;