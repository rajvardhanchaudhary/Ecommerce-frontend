import React, { useState } from "react";
import { createPortal } from "react-dom";

const StarsWithPopup = ({ avgRating, reviews }) => {
  const [hovered, setHovered] = useState(false);

  // Calculate rating percentages
  const ratingsPercent = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => r.rating === star).length;
    const percent = reviews.length
      ? Math.round((count / reviews.length) * 100)
      : 0;
    return { star, percent };
  });

  return (
    <div
      className="stars-with-popup"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ display: "inline-block", position: "relative" }}
    >
      <div className="stars">
        {[...Array(5)].map((_, i) => (
          <span
            key={i}
            className={i < Math.round(avgRating) ? "star filled" : "star"}
          >
            ★
          </span>
        ))}
      </div>
      <span className="rating-text">
        {avgRating.toFixed(1)} ({reviews.length} ratings)
      </span>

      {hovered &&
        createPortal(
          <div
            className="rating-popup-portal"
            style={{
              position: "absolute",
              top: window.scrollY + 50, // adjust for page scroll
              left: window.innerWidth / 2 - 130, // center horizontally
              width: 260,
              background: "#fff",
              border: "1px solid #ddd",
              borderRadius: 8,
              padding: 12,
              boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
              zIndex: 9999,
              opacity: 0,
              transform: "translateY(10px)",
              animation: "fadeSlideIn 0.25s forwards",
            }}
          >
            <h4>{avgRating.toFixed(1)} out of 5</h4>
            <p>{reviews.length} global ratings</p>
            {ratingsPercent.map(({ star, percent }) => (
              <div key={star} className="rating-row">
                <span className="rating-label">{star} star</span>
                <div className="rating-bar-container">
                  <div
                    className="rating-bar"
                    style={{ width: `${percent}%`, background: "#f39c12" }}
                  ></div>
                </div>
                <span className="rating-percent">{percent}%</span>
              </div>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
};

export default StarsWithPopup;
