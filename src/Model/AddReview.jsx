import React, { useState } from "react";
import "../Styles/AddReview.css";

// ReviewImage component with fallback
const ReviewImage = ({ src, alt, fallbackSrc = "/fallback-image.png" }) => {
  const [imgSrc, setImgSrc] = useState(src);

  const handleError = () => {
    if (imgSrc !== fallbackSrc) setImgSrc(fallbackSrc);
  };

  return (
    <img
      src={imgSrc}
      alt={alt}
      onError={handleError}
      className="ar-review-image-preview"
    />
  );
};

// Star Rating Component
const StarRating = ({ rating, onRatingChange }) => {
  return (
    <div className="ar-star-rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`ar-star ${rating >= star ? "ar-filled" : ""}`}
          onClick={() => onRatingChange(star)}
          role="button"
          aria-label={`Rate ${star} stars`}
        >
          ★
        </span>
      ))}
    </div>
  );
};

const AddReview = ({ productId, onReviewAdded, onClose, show }) => {
  const [review, setReview] = useState({ rating: 0, title: "", comment: "", imageUrl: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (!show) return null;

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setReview((prev) => ({ ...prev, imageUrl: previewUrl }));
  };

  const handleRemoveImage = () => {
    setReview((prev) => ({ ...prev, imageUrl: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    if (review.rating === 0 || !review.title.trim()) {
      setError("Please provide a rating and a title for your review.");
      setIsSubmitting(false);
      return;
    }

    try {
      const token = localStorage.getItem("authToken");

      const response = await fetch(
        `https://localhost:7150/api/Review/${productId}/reviews`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(review),
        }
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Failed to submit review: ${response.status} ${text}`);
      }

      const data = await response.json();

      setReview({ rating: 0, title: "", comment: "", imageUrl: "" });

      if (onReviewAdded) onReviewAdded(data);
      if (onClose) onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="ar-modal-overlay">
      <div className="ar-modal-backdrop" onClick={onClose}></div>
      <div className="ar-modal-container">
        <button className="ar-modal-close-btn" onClick={onClose} aria-label="Close modal">
  <svg xmlns="http://www.w3.org/2000/svg" 
       viewBox="0 0 24 24" 
       fill="none" 
       stroke="currentColor" 
       strokeWidth="2" 
       strokeLinecap="round" 
       strokeLinejoin="round" 
       className="ar-icon">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
</button>

        <h2 className="ar-modal-title">🌟 Share Your Experience</h2>

        <form onSubmit={handleSubmit} className="ar-review-form">
          <div className="ar-form-group">
            <label className="ar-form-label">Your Rating</label>
            <StarRating
              rating={review.rating}
              onRatingChange={(rating) => setReview({ ...review, rating })}
            />
          </div>

          <div className="ar-form-group">
            <label className="ar-form-label">Review Title</label>
            <input
              type="text"
              value={review.title}
              onChange={(e) => setReview({ ...review, title: e.target.value })}
              placeholder="Summarize your review"
              required
              className="ar-review-title-input"
            />
          </div>

          <div className="ar-form-group">
            <label className="ar-form-label">Your Review</label>
            <textarea
              value={review.comment}
              onChange={(e) => setReview({ ...review, comment: e.target.value })}
              placeholder="Tell us what you think..."
              rows={4}
              required
              className="ar-review-textarea"
            />
          </div>

          <div className="ar-form-group ar-image-upload-section">
            {review.imageUrl ? (
              <div className="ar-image-preview-container">
                <div className="ar-image-wrapper">
                  <ReviewImage src={review.imageUrl} alt="Review preview" />
                </div>
                <button
                  type="button"
                  className="ar-btn-remove-image"
                  onClick={handleRemoveImage}
                  aria-label="Remove image"
                >
                  <svg xmlns="http://www.w3.org/2000/svg"
     viewBox="0 0 24 24"
     fill="none"
     stroke="currentColor"
     strokeWidth="2"
     strokeLinecap="round"
     strokeLinejoin="round"
     className="ar-icon">
  <polyline points="3 6 5 6 21 6" />
  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
  <line x1="10" y1="11" x2="10" y2="17" />
  <line x1="14" y1="11" x2="14" y2="17" />
</svg>
 Remove Photo
                </button>
              </div>
            ) : (
              <div className="ar-upload-area">
                <input
                  type="url"
                  placeholder="Paste image URL (e.g., https://example.com/photo.jpg)"
                  value={review.imageUrl}
                  onChange={(e) =>
                    setReview((prev) => ({ ...prev, imageUrl: e.target.value.trim() }))
                  }
                  className="ar-url-input"
                />
              </div>
            )}
          </div>

          {error && <div className="ar-error-message">{error}</div>}

          <button
            type="submit"
            disabled={isSubmitting || review.rating === 0 || !review.title.trim()}
            className={`ar-submit-btn ${isSubmitting ? "ar-loading" : ""}`}
          >
            {isSubmitting ? (
              <span className="ar-spinner"></span>
            ) : (
              "Submit Review"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddReview;
