import { Navigate } from "react-router-dom";
import { useUser } from "../contexts/useUser";

export default function RequireAuth({ children, roles = [] }) {
  const { user, isReady } = useUser();

  if (!isReady) {
    return <div>Checking session...</div>;
  }

  if (!user.isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to="/books" replace />;
  }

  return children;
}
