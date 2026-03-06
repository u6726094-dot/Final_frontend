import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useUser } from "../contexts/useUser";

const STATUS_OPTIONS = [
  "INIT",
  "CLOSE-NO-AVAILABLE-BOOK",
  "ACCEPTED",
  "CANCEL-ADMIN",
  "CANCEL-USER"
];

export default function BookBorrow() {
  const API_URL = import.meta.env.VITE_API_URL;
  const { user } = useUser();
  const isAdmin = user.role === "ADMIN";
  const [searchParams] = useSearchParams();

  const initialBookId = useMemo(() => searchParams.get("bookId") || "", [searchParams]);

  const [bookId, setBookId] = useState(initialBookId);
  const [targetDate, setTargetDate] = useState("");
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadRequests = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const result = await fetch(`${API_URL}/api/borrow`, {
        method: "GET",
        credentials: "include"
      });

      if (result.status === 404) {
        setRequests([]);
        return;
      }

      if (result.status === 401) {
        setError("401 Unauthorized");
        setRequests([]);
        return;
      }

      if (result.status === 403) {
        setError("403 Forbidden");
        setRequests([]);
        return;
      }

      if (!result.ok) {
        setError("Cannot load borrow requests.");
        setRequests([]);
        return;
      }

      const payload = await result.json();
      const list = Array.isArray(payload)
        ? payload
        : payload?.requests ?? payload?.data ?? [];
      setRequests(Array.isArray(list) ? list : []);
    } catch {
      setError("Cannot connect to API.");
      setRequests([]);
    } finally {
      setIsLoading(false);
    }
  }, [API_URL]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  async function onCreateBorrow(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (isAdmin) {
      setError("ADMIN cannot create borrow request.");
      return;
    }

    const trimmedBookId = bookId.trim();
    if (!trimmedBookId) {
      setError("Book ID is required.");
      return;
    }

    const payload = {
      bookId: trimmedBookId,
      targetDate,
      createdAt: new Date().toISOString()
    };

    try {
      const result = await fetch(`${API_URL}/api/borrow`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload)
      });

      if (result.status === 403) {
        setError("403 Forbidden");
        return;
      }

      if (!result.ok) {
        setError("Cannot create request.");
        return;
      }

      setBookId("");
      setTargetDate("");
      setMessage("Borrow request created.");
      await loadRequests();
    } catch {
      setError("Cannot connect to API.");
    }
  }

  async function onUpdateStatus(requestId, requestStatus) {
    setError("");
    setMessage("");

    try {
      const result = await fetch(`${API_URL}/api/borrow`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ requestId, requestStatus })
      });

      if (result.status === 403) {
        setError("403 Forbidden");
        return;
      }

      if (!result.ok) {
        setError("Cannot update request status.");
        return;
      }

      setMessage("Request status updated.");
      await loadRequests();
    } catch {
      setError("Cannot connect to API.");
    }
  }

  return (
    <div className="page">
      <h2>{isAdmin ? "Borrow Requests (ADMIN)" : "Borrow a Book"}</h2>
      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/books">Books</Link>
      </div>

      {!isAdmin && (
        <form className="card" onSubmit={onCreateBorrow}>
          <h3>Create Borrow Request</h3>
          <div className="grid">
            <label>
              Book ID
              <input
                value={bookId}
                onChange={(event) => setBookId(event.target.value)}
                type="text"
                placeholder="required"
              />
            </label>

            <label>
              Target Date
              <input
                required
                value={targetDate}
                onChange={(event) => setTargetDate(event.target.value)}
                type="date"
              />
            </label>
          </div>
          <button type="submit">Submit Request</button>
        </form>
      )}

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <div className="card">
        <h3>{isAdmin ? "All Requests" : "My Requests"}</h3>
        {isLoading ? (
          <p>Loading requests...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Request ID</th>
                <th>User ID</th>
                <th>Book ID</th>
                <th>Created At</th>
                <th>Target Date</th>
                <th>Status</th>
                {isAdmin && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => {
                const reqId = req._id || req.id;
                const status = req.requestStatus || req.status || "INIT";
                return (
                  <tr key={reqId}>
                    <td>{reqId}</td>
                    <td>{req.userId || req.user || "-"}</td>
                    <td>{req.bookId || "-"}</td>
                    <td>{req.createdAt ? new Date(req.createdAt).toLocaleString() : "-"}</td>
                    <td>{req.targetDate ? new Date(req.targetDate).toLocaleDateString() : "-"}</td>
                    <td>{status}</td>
                    {isAdmin && (
                      <td>
                        <select
                          value={status}
                          onChange={(event) => onUpdateStatus(reqId, event.target.value)}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                    )}
                  </tr>
                );
              })}
              {requests.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6}>No requests.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
