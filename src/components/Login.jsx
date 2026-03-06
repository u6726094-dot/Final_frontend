import { useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import { useUser } from "../contexts/useUser";

export default function Login() {
  const [controlState, setControlState] = useState({
    isLoggingIn: false,
    isLoginError: false
  });

  const emailRef = useRef();
  const passRef = useRef();
  const { user, login, isReady } = useUser();

  async function onLogin() {
    setControlState((prev) => ({ ...prev, isLoggingIn: true, isLoginError: false }));

    const email = emailRef.current.value;
    const pass = passRef.current.value;

    const result = await login(email, pass);

    setControlState({
      isLoggingIn: false,
      isLoginError: !result
    });
  }

  if (!isReady) {
    return <p>Loading...</p>;
  }

  if (user.isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="page">
      <h1>Library Management Login</h1>
      <div className="card">
        <table>
          <tbody>
            <tr>
              <th>Email</th>
              <td>
                <input type="text" name="email" id="email" ref={emailRef} />
              </td>
            </tr>
            <tr>
              <th>Password</th>
              <td>
                <input type="password" name="password" id="password" ref={passRef} />
              </td>
            </tr>
          </tbody>
        </table>
        <button onClick={onLogin} disabled={controlState.isLoggingIn}>
          {controlState.isLoggingIn ? "Logging in..." : "Login"}
        </button>
        {controlState.isLoginError && <p className="error">Login incorrect</p>}
        <p className="hint">Test ADMIN: admin@test.com / admin123</p>
        <p className="hint">Test USER: user@test.com / user123</p>
      </div>
    </div>
  );
}
