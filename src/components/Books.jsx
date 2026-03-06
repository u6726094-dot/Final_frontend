import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useUser } from "../contexts/useUser";
import { fetchApiWithFallback } from "../utils/apiFallback";

export default function Books() {
  const API_URL = import.meta.env.VITE_API_URL;
  const { user } = useUser();
  const isAdmin = user.role === "ADMIN";

  const [filters, setFilters] = useState({ title: "", author: "" });
  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [createForm, setCreateForm] = useState({
    title: "",
    author: "",
    quantity: 1,
    location: ""
  });

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (filters.title.trim()) {
      params.set("title", filters.title.trim());
    }
    if (filters.author.trim()) {
      params.set("author", filters.author.trim());
    }
    const query = params.toString();
    return query ? `?${query}` : "";
  }, [filters]);

  const loadBooks = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const result = await fetchApiWithFallback(
        API_URL,
        [`/api/book${queryString}`, `/api/books${queryString}`],
        {
          method: "GET",
          credentials: "include"
        }
      );

      if (result.status === 401) {
        setError("401 Unauthorized. Please login again.");
        setBooks([]);
        return;
      }

      if (result.status === 403) {
        setError("403 Forbidden. You do not have permission.");
        setBooks([]);
        return;
      }

      if (!result.ok) {
        setError("Cannot load books.");
        setBooks([]);
        return;
      }

      const payload = await result.json();
      const list = Array.isArray(payload)
        ? payload
        : payload?.books ?? payload?.data ?? [];
      setBooks(Array.isArray(list) ? list : []);
    } catch {
      setError("Cannot connect to API.");
      setBooks([]);
    } finally {
      setIsLoading(false);
    }
  }, [API_URL, queryString]);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  async function onCreateBook(event) {
    event.preventDefault();

    if (!isAdmin) {
      setError("Only ADMIN can create books.");
      return;
    }

    setError("");
    const payload = {
      title: createForm.title.trim(),
      author: createForm.author.trim(),
      quantity: Number(createForm.quantity),
      location: createForm.location.trim()
    };

    try {
      const result = await fetchApiWithFallback(
        API_URL,
        ["/api/book", "/api/books"],
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload)
        }
      );

      if (result.status === 403) {
        setError("403 Forbidden. Only ADMIN can create books.");
        return;
      }

      if (!result.ok) {
        setError("Cannot create book.");
        return;
      }

      setCreateForm({ title: "", author: "", quantity: 1, location: "" });
      await loadBooks();
    } catch {
      setError("Cannot connect to API.");
    }
  }

  return (
    <div className="page">
      <h2>Books</h2>
      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/logout">Logout</Link>
      </div>

      <form className="card" onSubmit={(event) => event.preventDefault()}>
        <h3>Search</h3>
        <div className="grid">
          <label>
            Title
            <input
              value={filters.title}
              onChange={(event) =>
                setFilters((prev) => ({ ...prev, title: event.target.value }))
              }
              type="text"
            />
          </label>

          <label>
            Author
            <input
              value={filters.author}
              onChange={(event) =>
                setFilters((prev) => ({ ...prev, author: event.target.value }))
              }
              type="text"
            />
          </label>
        </div>
      </form>

      {isAdmin && (
        <form className="card" onSubmit={onCreateBook}>
          <h3>Create Book (ADMIN)</h3>
          <div className="grid">
            <label>
              Title
              <input
                required
                value={createForm.title}
                onChange={(event) =>
                  setCreateForm((prev) => ({ ...prev, title: event.target.value }))
                }
                type="text"
              />
            </label>

            <label>
              Author
              <input
                required
                value={createForm.author}
                onChange={(event) =>
                  setCreateForm((prev) => ({ ...prev, author: event.target.value }))
                }
                type="text"
              />
            </label>

            <label>
              Quantity
              <input
                required
                min="0"
                value={createForm.quantity}
                onChange={(event) =>
                  setCreateForm((prev) => ({ ...prev, quantity: event.target.value }))
                }
                type="number"
              />
            </label>

            <label>
              Location
              <input
                required
                value={createForm.location}
                onChange={(event) =>
                  setCreateForm((prev) => ({ ...prev, location: event.target.value }))
                }
                type="text"
              />
            </label>
          </div>
          <button type="submit">Create</button>
        </form>
      )}

      {error && <p className="error">{error}</p>}

      {isLoading ? (
        <p>Loading books...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Quantity</th>
              <th>Location</th>
              {isAdmin && <th>Status</th>}
            </tr>
          </thead>
          <tbody>
            {books.map((book) => (
              <tr key={book._id || book.id}>
                <td>
                  <Link to={`/books/${book._id || book.id}`}>
                    {book.title || "-"}
                  </Link>
                </td>
                <td>{book.author || "-"}</td>
                <td>{book.quantity ?? "-"}</td>
                <td>{book.location || "-"}</td>
                {isAdmin && <td>{book.status || "ACTIVE"}</td>}
              </tr>
            ))}
            {books.length === 0 && (
              <tr>
                <td colSpan={isAdmin ? 5 : 4}>No books found.</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
