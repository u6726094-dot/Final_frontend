import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useUser } from "../contexts/useUser";
import { fetchApiWithFallback } from "../utils/apiFallback";

export function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const API_URL = import.meta.env.VITE_API_URL;
  const isAdmin = user.role === "ADMIN";

  const [book, setBook] = useState(null);
  const [form, setForm] = useState({ title: "", author: "", quantity: 0, location: "" });
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadBook = useCallback(async () => {
    setIsLoading(true);
    setError("");
    setMessage("");

    try {
      const result = await fetchApiWithFallback(
        API_URL,
        [`/api/book/${id}`, `/api/books/${id}`],
        {
          method: "GET",
          credentials: "include"
        }
      );

      if (result.status === 401) {
        setError("401 Unauthorized");
        return;
      }

      if (result.status === 403) {
        setError("403 Forbidden");
        return;
      }

      if (!result.ok) {
        setError("Cannot load this book.");
        return;
      }

      const payload = await result.json();
      const item = payload?.book ?? payload?.data ?? payload;
      setBook(item);
      setForm({
        title: item?.title ?? "",
        author: item?.author ?? "",
        quantity: item?.quantity ?? 0,
        location: item?.location ?? ""
      });
    } catch {
      setError("Cannot connect to API.");
    } finally {
      setIsLoading(false);
    }
  }, [API_URL, id]);

  useEffect(() => {
    loadBook();
  }, [loadBook]);

  async function onUpdate(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!isAdmin) {
      setError("Only ADMIN can update books.");
      return;
    }

    try {
      const result = await fetchApiWithFallback(
        API_URL,
        [`/api/book/${id}`, `/api/books/${id}`],
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            title: form.title,
            author: form.author,
            quantity: Number(form.quantity),
            location: form.location
          })
        }
      );

      if (result.status === 403) {
        setError("403 Forbidden. ADMIN only.");
        return;
      }

      if (!result.ok) {
        setError("Update failed.");
        return;
      }

      setMessage("Book updated.");
      await loadBook();
    } catch {
      setError("Cannot connect to API.");
    }
  }

  async function onDelete() {
    setError("");
    setMessage("");

    if (!isAdmin) {
      setError("Only ADMIN can delete books.");
      return;
    }

    try {
      const result = await fetchApiWithFallback(
        API_URL,
        [`/api/book/${id}`, `/api/books/${id}`],
        {
          method: "DELETE",
          credentials: "include"
        }
      );

      if (result.status === 403) {
        setError("403 Forbidden. ADMIN only.");
        return;
      }

      if (!result.ok) {
        setError("Delete failed.");
        return;
      }

      navigate("/books", { replace: true });
    } catch {
      setError("Cannot connect to API.");
    }
  }

  if (isLoading) {
    return <p>Loading book details...</p>;
  }

  if (!book) {
    return (
      <div className="page">
        <p>{error || "Book not found."}</p>
        <Link to="/books">Back</Link>
      </div>
    );
  }

  return (
    <div className="page">
      <h2>Book Detail</h2>
      <div className="nav-links">
        <Link to="/books">Back to Books</Link>
        {user.role === "USER" && <Link to={`/borrow?bookId=${id}`}>Borrow This Book</Link>}
      </div>

      <form className="card" onSubmit={onUpdate}>
        <div className="grid">
          <label>
            Title
            <input
              disabled={!isAdmin}
              value={form.title}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, title: event.target.value }))
              }
              type="text"
            />
          </label>

          <label>
            Author
            <input
              disabled={!isAdmin}
              value={form.author}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, author: event.target.value }))
              }
              type="text"
            />
          </label>

          <label>
            Quantity
            <input
              disabled={!isAdmin}
              value={form.quantity}
              min="0"
              onChange={(event) =>
                setForm((prev) => ({ ...prev, quantity: event.target.value }))
              }
              type="number"
            />
          </label>

          <label>
            Location
            <input
              disabled={!isAdmin}
              value={form.location}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, location: event.target.value }))
              }
              type="text"
            />
          </label>
        </div>

        <p>Status: {book.status || "ACTIVE"}</p>

        {isAdmin && (
          <div className="button-row">
            <button type="submit">Update</button>
            <button type="button" className="danger" onClick={onDelete}>
              Soft Delete
            </button>
          </div>
        )}
      </form>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
    </div>
  );
}
