// src/components/Login.js
import React, { useState, useEffect, useContext } from "react";
import { FaEnvelope, FaLock } from "react-icons/fa";
import { useNavigate, Link } from "react-router-dom";
import { UserContext } from "../context/UserContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isFocusedEmail, setIsFocusedEmail] = useState(false);
  const [isFocusedPassword, setIsFocusedPassword] = useState(false);
  const [hover, setHover] = useState(false);

  const navigate = useNavigate();
  const { isLoggedIn, login } = useContext(UserContext);

  useEffect(() => {
    if (isLoggedIn) {
      navigate("/", { replace: true });
    }
  }, [isLoggedIn, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!email || !password) {
      setError("Please enter both email and password.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("https://localhost:7150/api/Auth/Login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      let data = {};
      try {
        data = await response.json();
      } catch {
        console.warn("Response was not JSON");
      }

      if (!response.ok) {
        setError(data?.message || `Error: ${response.status}`);
        return;
      }

      const token = data?.data?.jwtToken;
      if (token) {
        login(token);
      } else {
        setError("Login succeeded but no token received.");
        return;
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Network error. Check connection or API URL.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.rightSide}>
        <div style={styles.formContainer}>
          <h2 style={styles.title}>Welcome Back</h2>
          <p style={styles.subtitle}>Sign in to your account to continue.</p>

          {error && <p style={styles.error}>{error}</p>}

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.inputGroup}>
              <FaEnvelope style={styles.inputIcon} />
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
                  ...styles.input,
                  ...(isFocusedEmail && styles.inputFocus),
                }}
                onFocus={() => setIsFocusedEmail(true)}
                onBlur={() => setIsFocusedEmail(false)}
                aria-label="Email Address"
              />
            </div>

            <div style={styles.inputGroup}>
              <FaLock style={styles.inputIcon} />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{
                  ...styles.input,
                  ...(isFocusedPassword && styles.inputFocus),
                }}
                onFocus={() => setIsFocusedPassword(true)}
                onBlur={() => setIsFocusedPassword(false)}
                aria-label="Password"
              />
            </div>

            <div style={styles.links}>
              <Link to="/forgotPassword" style={styles.link}>
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                ...styles.button,
                ...(hover && styles.buttonHover),
                backgroundColor: loading ? "#5b6eae" : "#7289da",
              }}
              onMouseEnter={() => setHover(true)}
              onMouseLeave={() => setHover(false)}
            >
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>

          <p style={styles.footerText}>
            Don&apos;t have an account?{" "}
            <Link to="/register" style={styles.link}>
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: {
    display: "flex",
    height: "70vh",
    width: "100vw",
    fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
    backgroundColor: "#f0f2f5",
    overflow: "hidden",
  },
  rightSide: {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ffffff",
    padding: "20px",
  },
  formContainer: {
    width: "100%",
    maxWidth: "440px",
    padding: "40px 30px",
    borderRadius: "16px",
    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.12)",
    backgroundColor: "#fff",
  },
  title: {
    fontSize: "26px",
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: "8px",
    textAlign: "center",
  },
  subtitle: {
    fontSize: "14px",
    color: "#666",
    marginBottom: "24px",
    textAlign: "center",
    lineHeight: "1.5",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  inputGroup: {
    position: "relative",
    width: "100%",
  },
  inputIcon: {
    position: "absolute",
    left: "14px",
    top: "50%",
    transform: "translateY(-50%)",
    pointerEvents: "none",
    color: "#7289da",
    opacity: 0.6,
  },
  input: {
    width: "100%",
    padding: "16px 16px 16px 48px",
    fontSize: "15px",
    fontWeight: "400",
    color: "#1a1a1a",
    backgroundColor: "#f9f9fb",
    borderRadius: "12px",
    border: "1.5px solid #e3e6ea",
    outline: "none",
    boxShadow: "inset 0 1px 3px rgba(0, 0, 0, 0.05)",
    transition: "all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)",
  },
  inputFocus: {
    borderColor: "#7289da",
    boxShadow:
      "0 0 0 6px rgba(114, 137, 218, 0.15), inset 0 1px 4px rgba(0, 0, 0, 0.1)",
    backgroundColor: "#ffffff",
    transform: "translateY(-1px)",
  },
  links: {
    display: "flex",
    justifyContent: "flex-end",
    fontSize: "14px",
    marginTop: "-8px",
  },
  link: {
    color: "#7289da",
    textDecoration: "none",
    fontWeight: "500",
    fontSize: "14px",
  },
  button: {
    padding: "14px",
    backgroundColor: "#7289da",
    color: "white",
    fontSize: "16px",
    fontWeight: "500",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    transition: "background-color 0.3s ease, transform 0.15s ease",
  },
  buttonHover: {
    backgroundColor: "#5b6eae",
    transform: "translateY(-1px)",
  },
  error: {
    backgroundColor: "#ffebee",
    color: "#c62828",
    padding: "12px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "500",
    marginBottom: "16px",
    textAlign: "center",
  },
  footerText: {
    marginTop: "24px",
    fontSize: "14px",
    color: "#666",
    textAlign: "center",
  },
};

export default Login;