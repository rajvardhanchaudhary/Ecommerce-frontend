import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../Styles/ProductDetails.css";
import AddReview from "../Model/AddReview";

const ProductDetails = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [showImageModal, setShowImageModal] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [viewMode, setViewMode] = useState("single");
  const [selectedReview, setSelectedReview] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);

  // Memoized calculations
  const avgRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    const total = reviews.reduce((sum, r) => sum + r.rating, 0);
    return total / reviews.length;
  }, [reviews]);

  const allReviewImages = useMemo(() => 
    reviews
      .filter((r) => r.imageUrl)
      .flatMap((r) => r.imageUrl.split(",").map((url) => url.trim()))
      .filter(Boolean),
    [reviews]
  );

  const handleBuyNow = async () => {
  if (!product) return;

  try {
    const token = localStorage.getItem("authToken");
    if (!token) {
      toast.info("Please log in to continue.");
      navigate("/login");
      return;
    }

    // Create order in backend first
   const response = await fetch("https://localhost:7150/api/Order", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  },
  body: JSON.stringify({
    items: [
      { productId: product.id, quantity: quantity }
    ]
  }),
});


    if (!response.ok) throw new Error("Failed to create order");

    const data = await response.json();
    const newOrderId = data.id; // ensure your backend returns order id

    // Navigate to checkout
   navigate(`/checkout/${newOrderId}`);
  } catch (error) {
    console.error("Error creating order:", error);
    toast.error("Failed to proceed to checkout.");
  }
};


  // Fetch product
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch(`https://localhost:7150/api/Product/${productId}`);
        const result = await response.json();

        if (result.success && result.data) {
          setProduct(result.data);
        } else {
          setProduct(null);
        }
      } catch (error) {
        console.error("Error fetching product:", error);
        toast.error("Failed to load product details.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  // Fetch reviews
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await fetch(
          `https://localhost:7150/api/Review/${productId}/reviews`,
          {
            headers: {
              accept: "application/json",
              Authorization: `Bearer ${localStorage.getItem("authToken")}`,
            },
          }
        );
        const result = await response.json();
        if (result.success && result.data) {
          setReviews(result.data.reviews);
        }
      } catch (error) {
        console.error("Error fetching reviews:", error);
      }
    };

    fetchReviews();
  }, [productId]);

  // Optimized handlers with useCallback
  const handleImageClick = useCallback((index, review) => {
    setCurrentImageIndex(index);
    setSelectedReview(review);
    setShowImageModal(true);
    setViewMode("single");
  }, []);

  const handleSeeAllPhotos = useCallback(() => {
    setShowImageModal(true);
    setViewMode("grid");
  }, []);

  const closeModal = useCallback(() => {
    setShowImageModal(false);
  }, []);

  // Keyboard support for modal
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [closeModal]);

  const handleAddToCart = async () => {
    if (!product) return;

    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        toast.info("Please log in to add items to the cart.");
        navigate("/login");
        return;
      }

      const productIdToSend = product.id || product.productId;
      if (!productIdToSend) {
        toast.error("Invalid product. Cannot add to cart.");
        return;
      }

      const response = await fetch("https://localhost:7150/api/Cart/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: productIdToSend,
          quantity: quantity,
        }),
      });

      if (response.status === 401) {
        throw new Error("Unauthorized. Please log in again.");
      }

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to add product to cart");
      }

      setAddedToCart(true);
      toast.success(`${product.title} added to cart!`);
      setTimeout(() => setAddedToCart(false), 2000);
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast.error(error.message);
    }
  };


  const handleQuantityChange = (change) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1 && product && newQuantity <= product.stockQuantity) {
      setQuantity(newQuantity);
    }
  };

  // Rating distribution component
  const RatingDistribution = useMemo(() => {
    return ({ reviews }) => {
      return [5, 4, 3, 2, 1].map((star) => {
        const count = reviews.filter((r) => r.rating === star).length;
        const percent = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
        return (
          <div key={star} className="rating-row">
            <span className="rating-label">{star} star</span>
            <div className="rating-bar-container">
              <div
                className="rating-bar"
                style={{ width: `${percent}%` }}
              ></div>
            </div>
            <span className="rating-percent">{percent}%</span>
          </div>
        );
      });
    };
  }, []);

  if (loading)
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading product details...</p>
      </div>
    );

  if (!product) return <div className="not-found">No product found.</div>;

  return (
    <div className="product-page-container">
      <div className="product-details-container">
        {/* Left: Image */}
        <div className="product-image-section">
          <div className="main-image">
            <img 
              src={product.imageUrl} 
              alt={product.title} 
              loading="lazy"
              onError={(e) => {
                e.target.src = "https://via.placeholder.com/500x400?text=Image+Not+Found";
              }}
            />
          </div>
        </div>

        {/* Right: Info */}
        <div className="product-info-section">
          <h1 className="product-title">{product.title}</h1>

          {/* Rating with popup */}
          <div className="stars-with-popup">
            <div className="stars">
              {[...Array(5)].map((_, i) => {
                const starValue = i + 1;
                let starClass = "star"; // default: empty

                if (avgRating >= starValue) {
                  starClass = "star full";
                } else if (avgRating >= starValue - 0.5) {
                  starClass = "star half";
                }

                return (
                  <span key={i} className={starClass} aria-hidden="true">
                    ★
                  </span>
                );
              })}
            </div>

            <span className="rating-text">
              {avgRating.toFixed(1)} ({reviews.length} ratings)
            </span>

            {/* Hover Popup */}
            <div className="rating-popup">
              <h4>{avgRating.toFixed(1)} out of 5</h4>
              <p>{reviews.length} global ratings</p>
              <RatingDistribution reviews={reviews} />
              <button
                className="see-all-photos"
                onClick={() =>
                  document.getElementById("customer-reviews").scrollIntoView({ behavior: "smooth" })
                }
              >
                See customer reviews »
              </button>
            </div>
          </div>

          {/* Price */}
          <div className="price-container">
            {product.discount > 0 ? (
              <>
                <span className="current-price">
                  ${product.currentPrice.toLocaleString()}
                </span>
                <span className="original-price">
                  ${product.price.toLocaleString()}
                </span>
                <span className="discount">-{product.discount}%</span>
              </>
            ) : (
              <span className="current-price">${product.price.toLocaleString()}</span>
            )}
          </div>

          <p className="product-description">{product.description}</p>

          {/* Quantity Selector */}
          <div className="quantity-section">
            <h3>Quantity:</h3>
            <div className="quantity-selector">
              <button
                className="quantity-btn"
                onClick={() => handleQuantityChange(-1)}
                disabled={quantity <= 1}
              >
                -
              </button>
              <span className="quantity">{quantity}</span>
              <button
                className="quantity-btn"
                onClick={() => handleQuantityChange(1)}
                disabled={quantity >= product.stockQuantity}
              >
                +
              </button>
            </div>
            <span className="stock-left">{product.stockQuantity} available</span>
          </div>

          {/* Action Buttons */}
          <div className="action-buttons">
            <button
              className={`add-to-cart-btn ${addedToCart ? "added" : ""}`}
              onClick={handleAddToCart}
              disabled={addedToCart}
            >
              {addedToCart ? (
                <>
                  <span className="btn-icon">✓</span> Added to Cart
                </>
              ) : (
                <>
                  <span className="btn-icon">+</span> Add to Cart
                </>
              )}
            </button>
            <button className="buy-now-btn" onClick={handleBuyNow}>
              <span className="btn-icon">⚡</span> Buy Now
            </button>
          </div>

          {/* Meta */}
          <div className="product-meta">
            <p className="sku">SKU: {product.sku}</p>
            <div className={`stock-status ${product.stockQuantity > 0 ? "in-stock" : "out-of-stock"}`}>
              {product.stockQuantity > 0 ? "In Stock" : "Out of Stock"}
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="reviews-section" id="customer-reviews">
        <h2>Customer Reviews</h2>

        <div className="reviews-layout">
          {/* Left Column: Rating Distribution */}
          <div className="rating-column">
            <div className="rating-summary">
              {[...Array(5)].map((_, i) => {
                const starValue = i + 1;
                let starClass = "star"; // default: empty

                if (avgRating >= starValue) {
                  starClass = "star full";
                } else if (avgRating >= starValue - 0.5) {
                  starClass = "star half";
                }

                return (
                  <span key={i} className={starClass} aria-hidden="true">
                    ★
                  </span>
                );
              })}
              <span className="avg-rating">{avgRating.toFixed(1)} out of 5</span>
              <span className="total-ratings">({reviews.length} global ratings)</span>
            </div>

            <div className="rating-distribution">
              <RatingDistribution reviews={reviews} />
            </div>

            {/* Add Review Button */}
            <div className="add-review-section">
              <button 
                className="add-review-btn"
                onClick={() => setShowReviewModal(true)}
              >
                Write a Review
              </button>
            </div>
          </div>

          {/* Right Column: Customers Say, Images, Top Reviews */}
          <div className="content-column">
            {/* Customers Say */}
            <div className="customers-say">
              <h3>Customers say</h3>
              <p>
                Customers find the mouse works well and is of good quality, offering great value for money.
                They appreciate its comfort, describing it as ergonomically easy on the wrist and hand.
                The size receives mixed feedback — while some say it's perfect for smaller hands,
                others find it too small. The scroll wheel quality is negative, with customers reporting
                it can be unresponsive and moves erratically. The buttons and durability also receive
                mixed reviews, with some finding them nice while others say they make the experience
                frustrating, and some units breaking within six months of use.
              </p>
              <div className="tags">
                <span>Works well</span>
                <span>Quality</span>
                <span>Value for money</span>
                <span>Comfort</span>
                <span>Size</span>
                <span>Buttons</span>
                <span>Durability</span>
                <span>Scroll wheel quality</span>
              </div>
            </div>

            {/* Image Carousel */}
            {allReviewImages.length > 0 && (
              <div className="image-carousel">
                <div className="carousel-wrapper">
                  <button className="carousel-btn">←</button>
                  <div className="carousel-images">
                    {allReviewImages.map((url, index) => {
                      const review = reviews.find(r => r.imageUrl && r.imageUrl.includes(url));
                      return (
                        <div key={index} className="carousel-item" onClick={() => handleImageClick(index, review)}>
                          <img 
                            src={url} 
                            alt="Review" 
                            loading="lazy"
                            onError={(e) => {
                              e.target.src = "https://via.placeholder.com/100x100?text=Image+Error";
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <button className="carousel-btn">→</button>
                </div>
                <button className="see-all-photos" onClick={handleSeeAllPhotos}>
                  See all photos →
                </button>
              </div>
            )}

            {/* Top Reviews */}
            <div className="top-reviews">
              <h3>Top reviews from the United States</h3>
              {reviews.length > 0 ? (
                reviews.slice(0, 2).map((review) => (
                  <div key={review.id} className="review-card">
                    <div className="review-header">
                      <div className="reviewer-info">
                        <span className="reviewer-name">{review.userName || "Anonymous"}</span>
                        {review.isVerifiedPurchase && (
                          <span className="verified-badge">Verified Purchase</span>
                        )}
                      </div>
                      <div className="review-date">
                        Reviewed in the United States on{" "}
                        {new Date(review.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="review-rating">
                      {[...Array(5)].map((_, i) => (
                        <span key={i} className={i < review.rating ? "star filled" : "star"}>
                          ★
                        </span>
                      ))}
                      <span className="review-title">{review.title || "No title"}</span>
                    </div>
                    <p className="review-comment">{review.comment}</p>
                    <div className="review-actions">
                      <button className="helpful-btn">Helpful</button>
                      <button className="report-btn">Report</button>
                    </div>
                  </div>
                ))
              ) : (
                <p>No reviews yet. Be the first to write one!</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Image Modal */}
      {showImageModal && (
        <div className="image-modal-overlay" onClick={closeModal}>
          <div className="image-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={closeModal}>×</button>

            {viewMode === "single" && (
              <div className="split-view">
                {/* Left: Image */}
                <div className="image-panel">
                  <button
                    className="nav-arrow left"
                    onClick={() =>
                      setCurrentImageIndex((i) => (i - 1 + allReviewImages.length) % allReviewImages.length)
                    }
                  >
                    ←
                  </button>
                  <img
                    src={allReviewImages[currentImageIndex]}
                    alt="Full view"
                    className="modal-image"
                  />
                  <button
                    className="nav-arrow right"
                    onClick={() =>
                      setCurrentImageIndex((i) => (i + 1) % allReviewImages.length)
                    }
                  >
                    →
                  </button>
                </div>

                {/* Right: Review Info */}
                {selectedReview && (
                  <div className="review-panel">
                    <div className="review-header">
                      <div className="reviewer-info">
                        <span className="reviewer-name">{selectedReview.userName || "Anonymous"}</span>
                        {selectedReview.isVerifiedPurchase && (
                          <span className="verified-badge">✅ Verified Purchase</span>
                        )}
                      </div>
                      <div className="review-date">
                        Reviewed in the United States on{" "}
                        {new Date(selectedReview.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="review-rating">
                      {[...Array(5)].map((_, i) => (
                        <span key={i} className={i < selectedReview.rating ? "star filled" : "star"}>★</span>
                      ))}
                      <span className="review-title">{selectedReview.title || "No title"}</span>
                    </div>

                    <p className="review-comment">{selectedReview.comment}</p>

                    <div className="review-actions">
                      <button className="helpful-btn">Helpful</button>
                      <button className="report-btn">Report</button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Grid View */}
            {viewMode === "grid" && (
              <div className="grid-view">
                <h3>All photos</h3>
                <div className="image-grid">
                  {allReviewImages.map((url, index) => {
                    const review = reviews.find(r => r.imageUrl && r.imageUrl.includes(url));
                    return (
                      <div
                        key={index}
                        className="grid-item"
                        onClick={() => {
                          setSelectedReview(review);
                          setCurrentImageIndex(index);
                          setViewMode("single");
                        }}
                      >
                        <img 
                          src={url} 
                          alt={`Review ${index + 1}`} 
                          loading="lazy"
                          onError={(e) => {
                            e.target.src = "https://via.placeholder.com/150x150?text=Image+Error";
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Review Modal */}
      <AddReview
        productId={product.id}
        onReviewAdded={(newReview) => {
          setReviews(prev => [newReview, ...prev]);
          setShowReviewModal(false);
        }}
        show={showReviewModal}
        onClose={() => setShowReviewModal(false)}
      />

      {/* Toast container */}
      <ToastContainer
        position="top-right"
        autoClose={2000}
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick
        pauseOnHover
        draggable
        theme="colored"
      />
    </div>
  );
};

export default ProductDetails;