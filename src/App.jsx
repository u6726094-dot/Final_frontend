import "./App.css";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import RequireAuth from "./middleware/RequireAuth";
import Login from "./components/Login";
import Logout from "./components/Logout";
import Books from "./components/Books";
import { BookDetail } from "./components/BookDetail";
import BookBorrow from "./components/BookBorrow";
import { useUser } from "./contexts/useUser";

function Dashboard() {
  const { user } = useUser();

  return (
    <div className="page">
      <h1>Library Management System</h1>
      <p>
        Logged in as <strong>{user.email}</strong> ({user.role || "USER"})
      </p>
      <nav className="nav-links">
        <Link to="/books">Books</Link>
        {user.role === "USER" && <Link to="/borrow">Borrow</Link>}
        {user.role === "ADMIN" && <Link to="/borrow">Borrow Requests</Link>}
        <Link to="/logout">Logout</Link>
      </nav>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/logout"
        element={
          <RequireAuth>
            <Logout />
          </RequireAuth>
        }
      />

      <Route
        path="/"
        element={
          <RequireAuth>
            <Dashboard />
          </RequireAuth>
        }
      />

      <Route
        path="/books"
        element={
          <RequireAuth>
            <Books />
          </RequireAuth>
        }
      />
      <Route
        path="/book"
        element={
          <RequireAuth>
            <Books />
          </RequireAuth>
        }
      />

      <Route
        path="/books/:id"
        element={
          <RequireAuth>
            <BookDetail />
          </RequireAuth>
        }
      />
      <Route
        path="/book/:id"
        element={
          <RequireAuth>
            <BookDetail />
          </RequireAuth>
        }
      />

      <Route
        path="/borrow"
        element={
          <RequireAuth>
            <BookBorrow />
          </RequireAuth>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
