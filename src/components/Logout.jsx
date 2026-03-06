//You can modify this component.

import { useEffect, useState } from "react";
import { useUser } from "../contexts/useUser";
import { Navigate } from "react-router-dom";

export default function Logout() {
  const [isLoading, setIsLoading] = useState(true);
  const { logout } = useUser();

  useEffect(() => {
    async function onLogout() {
      await logout();
      setIsLoading(false);
    }

    onLogout();
  }, [logout]);

  if (isLoading) {
    return <h3>Logging out...</h3>;
  }

  return <Navigate to="/login" replace />;
}
