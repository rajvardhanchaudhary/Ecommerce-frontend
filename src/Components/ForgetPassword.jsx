import React, { useState } from 'react';
import { FaEnvelope, FaArrowLeft } from 'react-icons/fa';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage('');

    try {
      const response = await fetch('https://localhost:7150/api/Auth/ForgotPassword', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setIsSuccess(true);
        setMessage(data.message || 'Password reset link has been sent to your email.');
        setEmail(''); // Clear on success
      } else {
        setIsSuccess(false);
        setMessage(data.message || 'Failed to send reset link. Please try again.');
      }
    } catch  {
      setIsSuccess(false);
      setMessage('Network error. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
      setIsFocused(false); // Reset focus
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.rightSide}>
        <div style={styles.formContainer}>
          {/* Back Button */}
          <button
            onClick={() => (window.location.href = '/login')}
            style={styles.backButton}
          >
            <FaArrowLeft /> Back to Login
          </button>

          {/* Icon */}
          <div style={styles.iconWrapper}>
            <FaEnvelope size={36} color="#7289da" />
          </div>

          {/* Title & Subtitle */}
          <h2 style={styles.title}>Forgot Password?</h2>
          <p style={styles.subtitle}>
            No worries! Enter your email and we’ll send you a link to reset your password.
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.inputGroup}>
              <FaEnvelope style={styles.inputIcon} />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                required
                style={{
                  ...styles.input,
                  ...(isHovered && styles.inputHover),
                  ...(isFocused && styles.inputFocus),
                }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                ...styles.button,
                backgroundColor: isSubmitting ? '#5b6eae' : '#7289da',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
              }}
            >
              {isSubmitting ? 'Sending Reset Link...' : 'Send Reset Link'}
            </button>
          </form>

          {/* Status Message */}
          {message && (
            <p style={{ ...styles.message, color: isSuccess ? '#4CAF50' : '#f44336' }}>
              {message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

// === STYLES ===
const styles = {
  page: {
    display: 'flex',
    height: '70vh',
    width: '99vw',
    fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
    backgroundColor: '#f0f2f5',
    overflow: 'hidden',
  },

  // Right Side (Form)
  rightSide: {
    flex: 1,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: '20px',
  },
  formContainer: {
    width: '100%',
    maxWidth: '440px',
    padding: '40px 30px',
    borderRadius: '16px',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.12)',
    backgroundColor: '#fff',
    position: 'relative',
  },
  backButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    color: '#7289da',
    background: 'none',
    border: 'none',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    marginBottom: '20px',
    padding: 0,
  },
  iconWrapper: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '16px',
  },
  title: {
    fontSize: '26px',
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: '10px',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: '14px',
    color: '#666',
    marginBottom: '30px',
    lineHeight: '1.5',
    textAlign: 'center',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  inputGroup: {
    position: 'relative',
    width: '100%',
  },
  inputIcon: {
    position: 'absolute',
    left: '14px',
    top: '50%',
    transform: 'translateY(-50%)',
    pointerEvents: 'none',
    color: '#7289da',
    opacity: 0.6,
  },
  input: {
    width: '100%',
    padding: '16px 16px 16px 48px',
    fontSize: '15px',
    fontWeight: '400',
    color: '#1a1a1a',
    backgroundColor: '#f9f9fb',
    borderRadius: '12px',
    border: '1.5px solid #e3e6ea',
    outline: 'none',
    boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.05)',
    transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
  },
  inputHover: {
    borderColor: '#7289da',
    backgroundColor: '#ffffff',
    boxShadow: 'inset 0 1px 4px rgba(0, 0, 0, 0.08)',
  },
  inputFocus: {
    borderColor: '#7289da',
    boxShadow: '0 0 0 6px rgba(114, 137, 218, 0.15), inset 0 1px 4px rgba(0, 0, 0, 0.1)',
    backgroundColor: '#ffffff',
    transform: 'translateY(-1px)',
  },
  button: {
    padding: '14px',
    backgroundColor: '#7289da',
    color: 'white',
    fontSize: '16px',
    fontWeight: '500',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease, transform 0.15s ease',
  },
  message: {
    marginTop: '20px',
    fontSize: '14px',
    fontWeight: '500',
    textAlign: 'center',
    minHeight: '20px',
    lineHeight: '1.4',
  },
};

export default ForgotPassword;