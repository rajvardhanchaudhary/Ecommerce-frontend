import React, { useState, useEffect } from 'react';

// The following icons are replaced with inline SVG to remove the external dependency.
// FaKey is replaced with a key icon SVG.
// FaArrowLeft is replaced with a left arrow SVG.
const KeyIcon = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512">
    <path fill="currentColor" d="M144 144v48H304V144c0-44.2-35.8-80-80-80s-80 35.8-80 80zM368 192H344v-48c0-70.7-57.3-128-128-128S88 73.3 88 144v48H64c-35.3 0-64 28.7-64 64v224c0 35.3 28.7 64 64 64h320c35.3 0 64-28.7 64-64V256c0-35.3-28.7-64-64-64zM320 352a48 48 0 1 1 0-96 48 48 0 1 1 0 96z"/>
  </svg>
);

const ArrowLeftIcon = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512">
    <path fill="currentColor" d="M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L109.3 288H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H109.3l105.4-105.4c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160z"/>
  </svg>
);

const ResetPassword = () => {
  const queryParams = new URLSearchParams(window.location.search);
  const tokenFromURL = queryParams.get('token');
  const emailFromURL = queryParams.get('email');

  const [newPassword, setNewPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  // Custom state for the toast-like notification
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [messageVisible, setMessageVisible] = useState(false);

  useEffect(() => {
    if (message) {
      setMessageVisible(true);
      const timer = setTimeout(() => {
        setMessageVisible(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage('');
    
    const payload = {
      email: emailFromURL,
      token: tokenFromURL,
      newPassword,
    };

    try {
      const response = await fetch('https://localhost:7150/api/Auth/ResetPassword', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        setIsSuccess(true);
        setMessage(data.message || 'Password reset successful! You can now log in with your new password.');
      } else {
        setIsSuccess(false);
        setMessage(data.message || 'Invalid or expired link. Please request a new reset link.');
      }
    } catch {
      setIsSuccess(false);
      setMessage('Network error. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <style>
        {`
        body {
          font-family: sans-serif;
          background-color: #f3f4f6;
          margin: 0;
          padding: 0;
        }

        .container {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          padding: 1rem;
        }

        .form-card {
          width: 100%;
          max-width: 440px;
          padding: 2rem;
          border-radius: 1rem;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
          background-color: white;
          position: relative;
          transition: all 500ms ease-in-out;
        }

        .toast-notification {
          position: fixed;
          top: 1rem;
          right: 1rem;
          z-index: 50;
          padding: 1rem;
          border-radius: 0.75rem;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
          transition: all 300ms ease-in-out;
          opacity: 0;
          transform: translateY(1rem);
        }

        .toast-notification.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .toast-success {
          background-color: #22c55e; /* green-500 */
          color: white;
        }

        .toast-error {
          background-color: #ef4444; /* red-500 */
          color: white;
        }

        .back-button {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #6366f1; /* indigo-500 */
          background: none;
          border: none;
          margin-bottom: 1.25rem;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: color 300ms;
        }

        .back-button:hover {
          color: #4f46e5; /* indigo-600 */
        }

        .icon-wrapper {
          display: flex;
          justify-content: center;
          margin-bottom: 1rem;
        }

        .main-icon {
          width: 3rem;
          height: 3rem;
          color: #6366f1; /* indigo-500 */
        }

        .title {
          font-size: 1.875rem;
          font-weight: 700;
          color: #1f2937; /* gray-800 */
          margin-bottom: 0.5rem;
          text-align: center;
        }

        .subtitle {
          font-size: 0.875rem;
          color: #6b7280; /* gray-500 */
          margin-bottom: 2rem;
          text-align: center;
          line-height: 1.5;
        }

        .form {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .input-group {
          position: relative;
          width: 100%;
        }

        .input-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          pointer-events: none;
          color: #6366f1; /* indigo-500 */
          opacity: 0.6;
          width: 1.25rem;
          height: 1.25rem;
        }

        .input-field {
          width: 100%;
          padding: 1rem 1rem 1rem 3rem;
          font-size: 1rem;
          font-weight: 400;
          color: #1f2937; /* gray-900 */
          background-color: #f9fafb; /* gray-50 */
          border-radius: 0.75rem;
          border: 2px solid transparent;
          outline: none;
          transition: all 300ms;
          box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05);
        }

        .input-field.hovered {
          border-color: #6366f1; /* indigo-500 */
          background-color: white;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }

        .input-field.focused {
          border-color: #6366f1; /* indigo-500 */
          box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.25), 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
          background-color: white;
        }

        .submit-button {
          padding: 1rem 1.5rem;
          font-size: 1rem;
          font-weight: 600;
          color: white;
          border-radius: 0.75rem;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
          transition: all 300ms;
          transform: scale(1);
          cursor: pointer;
          border: none;
        }
        
        .submit-button:disabled {
          background-color: #a5b4fc; /* indigo-400 */
          cursor: not-allowed;
          transform: scale(1);
        }

        .submit-button:not(:disabled) {
          background-color: #6366f1; /* indigo-500 */
        }
        
        .submit-button:not(:disabled):hover {
          background-color: #4f46e5; /* indigo-600 */
        }
        
        .submit-button:not(:disabled):active {
          transform: scale(0.98);
        }
        `}
      </style>

      {/* Custom toast notification system */}
      {messageVisible && (
        <div 
          className={`toast-notification ${isSuccess ? 'toast-success' : 'toast-error'} visible`}
          role="alert"
        >
          {message}
        </div>
      )}

      <div className="container">
        <div className="form-card">
          <button
            onClick={() => (window.location.href = '/')}
            className="back-button"
          >
            <ArrowLeftIcon className="w-4 h-4" /> Back to Login
          </button>

          <div className="icon-wrapper">
            <KeyIcon className="main-icon" />
          </div>

          <h2 className="title">Set New Password</h2>
          <p className="subtitle">
            Choose a strong password to secure your account.
          </p>

          <form onSubmit={handleSubmit} className="form">
            <div className="input-group">
              <KeyIcon className="input-icon" />
              <input
                type="password"
                placeholder="New Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={isSubmitting}
                required
                className={`input-field ${isHovered ? 'hovered' : ''} ${isFocused ? 'focused' : ''}`}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="submit-button"
            >
              {isSubmitting ? 'Updating Password...' : 'Reset Password'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default ResetPassword;
