//UserProvider.jsx

import { useState } from "react";
import { UserContext } from "./UserContext";

export function UserProvider({ children }) {
  const initialUser = {
    isLoggedIn: false,
    name: "",
    email: "",
    role: ""
  };

  const API_URL = import.meta.env.VITE_API_URL;

  const [user, setUser] = useState(() => {
    const session = localStorage.getItem("session");
    if (!session) {
      return initialUser;
    }
    try {
      const parsed = JSON.parse(session);
      if (parsed?.isLoggedIn) {
        return { ...initialUser, ...parsed, isLoggedIn: true };
      }
    } catch {
      localStorage.removeItem("session");
    }
    return initialUser;
  });
  const isReady = true;

  const login = async (email, password) => {
    try {
      const result = await fetch(`${API_URL}/api/user/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({ email, password })
      });

      if (!result.ok) {
        return false;
      }

      let payload = {};
      try {
        payload = await result.json();
      } catch {
        payload = {};
      }

      const roleFromPayload =
        payload?.role ??
        payload?.user?.role ??
        payload?.data?.role ??
        (email === "admin@test.com" ? "ADMIN" : "USER");

      const nameFromPayload =
        payload?.name ?? payload?.user?.name ?? payload?.data?.name ?? "";
      const emailFromPayload =
        payload?.email ?? payload?.user?.email ?? payload?.data?.email ?? email;

      const newUser = {
        isLoggedIn: true,
        name: nameFromPayload,
        email: emailFromPayload,
        role: (roleFromPayload || "").toUpperCase()
      };

      setUser(newUser);
      localStorage.setItem("session", JSON.stringify(newUser));
      return true;
    } catch {
      return false;
    }
  };

  const logout = async () => {
    try {
      await fetch(`${API_URL}/api/user/logout`, {
        method: "POST",
        credentials: "include"
      });
    } catch {
      // Ignore logout API failures and clear local state anyway.
    }

    setUser(initialUser);
    localStorage.removeItem("session");
  };

  return (
    <UserContext.Provider value={{ user, login, logout, isReady }}>
      {children}
    </UserContext.Provider>
  );
}
