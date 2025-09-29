import React, { useState } from "react";
import {
  FaEnvelope,
  FaUser,
  FaLock,
  FaPhone,
  FaHome,
  FaBriefcase,
  FaArrowLeft,
} from "react-icons/fa";

const Signup = () => {
  const [form, setForm] = useState({
    email: "",
    userName: "",
    password: "",
    name: "",
    phone: "",
    address: "",
    role: "User",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validation
    if (
      !form.email ||
      !form.userName ||
      !form.password ||
      !form.name ||
      !form.phone ||
      !form.address ||
      !form.role
    ) {
      setError("Please fill in all fields.");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("https://localhost:7150/api/Auth/Register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          userName: form.userName,
          password: form.password,
          name: form.name,
          phone: form.phone,
          address: form.address,
          roles: [form.role], // Send as array
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Signup failed. Please try again.");
      } else {
        setSuccess(
          "🎉 Signup successful! Please check your email to verify your account."
        );
        // Reset form
        setForm({
          email: "",
          userName: "",
          password: "",
          name: "",
          phone: "",
          address: "",
          role: "User",
        });
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Right Side - Signup Form */}
      <div style={styles.rightSide}>
        <div style={styles.formContainer}>
          {/* Back Button */}
          <button
            onClick={() => (window.location.href = "/login")}
            style={styles.backButton}
          >
            <FaArrowLeft /> Back to Login
          </button>

          <h2 style={styles.title}>Create an Account</h2>
          <p style={styles.subtitle}>Join us by filling in your details.</p>

          {error && <div style={styles.error}>{error}</div>}
          {success && <div style={styles.success}>{success}</div>}

          <form onSubmit={handleSubmit} style={styles.form}>
            {/* Email */}
            <div style={styles.inputGroup}>
              <FaEnvelope style={styles.inputIcon} />
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={form.email}
                onChange={handleChange}
                required
                style={inputStyle(focusedField === "email", isHovered)}
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField(null)}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              />
            </div>

            {/* Username */}
            <div style={styles.inputGroup}>
              <FaUser style={styles.inputIcon} />
              <input
                type="text"
                name="userName"
                placeholder="Username"
                value={form.userName}
                onChange={handleChange}
                required
                style={inputStyle(focusedField === "userName", isHovered)}
                onFocus={() => setFocusedField("userName")}
                onBlur={() => setFocusedField(null)}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              />
            </div>

            {/* Password */}
            <div style={styles.inputGroup}>
              <FaLock style={styles.inputIcon} />
              <input
                type="password"
                name="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                required
                style={inputStyle(focusedField === "password", isHovered)}
                onFocus={() => setFocusedField("password")}
                onBlur={() => setFocusedField(null)}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              />
            </div>

            {/* Full Name */}
            <div style={styles.inputGroup}>
              <FaUser style={styles.inputIcon} />
              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={form.name}
                onChange={handleChange}
                required
                style={inputStyle(focusedField === "name", isHovered)}
                onFocus={() => setFocusedField("name")}
                onBlur={() => setFocusedField(null)}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              />
            </div>

            {/* Phone */}
            <div style={styles.inputGroup}>
              <FaPhone style={styles.inputIcon} />
              <input
                type="tel"
                name="phone"
                placeholder="Phone Number"
                value={form.phone}
                onChange={handleChange}
                required
                style={inputStyle(focusedField === "phone", isHovered)}
                onFocus={() => setFocusedField("phone")}
                onBlur={() => setFocusedField(null)}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              />
            </div>

            {/* Address */}
            <div style={styles.inputGroup}>
              <FaHome style={styles.inputIcon} />
              <input
                type="text"
                name="address"
                placeholder="Address"
                value={form.address}
                onChange={handleChange}
                required
                style={inputStyle(focusedField === "address", isHovered)}
                onFocus={() => setFocusedField("address")}
                onBlur={() => setFocusedField(null)}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              />
            </div>

            {/* Role Dropdown */}
            <div style={styles.inputGroup}>
              <FaBriefcase style={styles.inputIcon} />
              <select
                name="role"
                value={form.role}
                onChange={handleChange}
                required
                style={{
                  ...inputStyle(focusedField === "role", isHovered),
                  paddingLeft: "48px", // Match icon padding
                  appearance: "none", // Remove default arrow
                  backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%237289da' strokeWidth='2' height='14' width='14' %3e%3cpolyline points='6,9 12,15 18,9'%3e%3c/polyline%3e%3c/svg%3e")`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 14px center",
                  width: "100%",
                  cursor: "pointer",
                }}
              >
                <option value="User">User</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                ...styles.button,
                backgroundColor: loading ? "#5b6eae" : "#7289da",
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "Creating Account..." : "Sign Up"}
            </button>
          </form>

          <p style={styles.footerText}>
            Already have an account?{" "}
            <a href="/login" style={styles.link}>
              Log in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

// Reusable input style function
const inputStyle = (isFocused, isHovered) => ({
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
  ...(isHovered &&
    !isFocused && {
      borderColor: "#7289da",
      backgroundColor: "#ffffff",
      boxShadow: "inset 0 1px 4px rgba(0, 0, 0, 0.08)",
    }),
  ...(isFocused && {
    borderColor: "#7289da",
    boxShadow:
      "0 0 0 6px rgba(114, 137, 218, 0.15), inset 0 1px 4px rgba(0, 0, 0, 0.1)",
    backgroundColor: "#ffffff",
    transform: "translateY(-1px)",
  }),
});

// === STYLES ===
const styles = {
  page: {
    display: "flex",
    height: "100vh",
    width: "100vw",
    fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
    backgroundColor: "#f0f2f5",
    overflow: "hidden",
  },

  leftSide: {
    flex: 1,
    background: "linear-gradient(135deg, #7289da, #4e5d94)",
    color: "#fff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    textAlign: "center",
  },
  leftSideBg: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background:
      "radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px)",
    backgroundSize: "24px 24px",
    opacity: 0.3,
    zIndex: 1,
  },
  brand: {
    zIndex: 2,
    padding: "20px",
  },
  logo: {
    fontSize: "36px",
    fontWeight: "700",
    margin: 0,
  },
  tagline: {
    fontSize: "18px",
    opacity: 0.9,
    marginTop: "8px",
    fontWeight: "300",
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
    maxWidth: "460px",
    maxHeight: "100vh", // Added max height for scroll
    padding: "10px 30px",
    borderRadius: "16px",
    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.12)",
    backgroundColor: "#fff",
  },
  backButton: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    color: "#7289da",
    background: "none",
    border: "none",
    fontSize: "14px",
    fontWeight: "500",
    cursor: "pointer",
    marginBottom: "8px",
    padding: 0,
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
  success: {
    backgroundColor: "#e8f5e8",
    color: "#2e7d32",
    padding: "12px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "500",
    marginBottom: "16px",
    textAlign: "center",
  },
  footerText: {
    marginTop: "7px",
    fontSize: "14px",
    color: "#666",
    textAlign: "center",
  },
};

export default Signup;
