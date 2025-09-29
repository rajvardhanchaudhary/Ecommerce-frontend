import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../Styles/ProductsList.css';

const ProductsList = () => {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [addedToCartStates, setAddedToCartStates] = useState({});
  const [reviews, setReviews] = useState({}); // Store reviews by product ID

  const productsPerPage = 12;
  const navigate = useNavigate();
  const API_URL = 'https://localhost:7150/api/Product';

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        setProducts(data);
        
        // Fetch reviews for all products
        fetchAllReviews(data);
      } catch (e) {
        console.error("Fetching products failed:", e);
        const errorMessage = e.message.includes('Failed to fetch') 
          ? "Connection failed. Check if the backend server is running on 'https://localhost:7150'."
          : e.message || 'An unknown error occurred while fetching products.';
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Fetch reviews for all products
  const fetchAllReviews = async (products) => {
    const reviewsMap = {};
    const reviewPromises = products.map(async (product) => {
      try {
        const response = await fetch(
          `https://localhost:7150/api/Review/${product.id}/reviews`,
          {
            headers: {
              accept: "application/json",
              Authorization: `Bearer ${localStorage.getItem("authToken")}`,
            },
          }
        );
        const result = await response.json();
        if (result.success && result.data) {
          reviewsMap[product.id] = result.data.reviews;
        }
      } catch (error) {
        console.error(`Error fetching reviews for product ${product.id}:`, error);
        reviewsMap[product.id] = [];
      }
    });

    await Promise.all(reviewPromises);
    setReviews(reviewsMap);
  };

  // Calculate average rating for a product
  const calculateAvgRating = (productId) => {
    const productReviews = reviews[productId] || [];
    if (productReviews.length === 0) return 0;
    const total = productReviews.reduce((sum, r) => sum + r.rating, 0);
    return total / productReviews.length;
  };

  // Get total review count for a product
  const getReviewCount = (productId) => {
    return reviews[productId]?.length || 0;
  };

  // Add to Cart functionality
  const handleAddToCart = async (product, event) => {
    event.stopPropagation();
    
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
          quantity: 1,
        }),
      });

      if (response.status === 401) {
        throw new Error("Unauthorized. Please log in again.");
      }

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to add product to cart");
      }

      // Set added state for this specific product
      setAddedToCartStates(prev => ({
        ...prev,
        [product.id]: true
      }));

      toast.success(`${product.title} added to cart!`);
      
      // Reset added state after 2 seconds
      setTimeout(() => {
        setAddedToCartStates(prev => ({
          ...prev,
          [product.id]: false
        }));
      }, 2000);
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast.error(error.message);
    }
  };

  // Filter and sort products
  const filteredAndSortedProducts = React.useMemo(() => {
    let filtered = products.filter(product =>
      product.title?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    switch (sortBy) {
      case 'price-low':
        return filtered.sort((a, b) => (a.currentPrice || a.price) - (b.currentPrice || b.price));
      case 'price-high':
        return filtered.sort((a, b) => (b.currentPrice || b.price) - (a.currentPrice || a.price));
      case 'name':
        return filtered.sort((a, b) => a.title?.localeCompare(b.title));
      case 'stock':
        return filtered.sort((a, b) => b.stockQuantity - a.stockQuantity);
      case 'rating':
        return filtered.sort((a, b) => calculateAvgRating(b.id) - calculateAvgRating(a.id));
      default:
        return filtered;
    }
  }, [products, searchTerm, sortBy]);

  const getStockClass = (quantity) => {
    if (quantity <= 0) return 'stock-out';
    if (quantity <= 10) return 'stock-low';
    return 'stock-high';
  };

  const handleProductClick = (id) => {
    navigate(`/products/${id}`);
  };

  // Star Rating Component
  const StarRating = ({ rating, reviewCount, showCount = true }) => {
    const avgRating = rating || 0;
    
    return (
      <div className="star-rating-container">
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
        {showCount && reviewCount > 0 && (
          <span className="rating-text">
            ({reviewCount})
          </span>
        )}
      </div>
    );
  };

  // Pagination logic
  const indexOfLast = currentPage * productsPerPage;
  const indexOfFirst = indexOfLast - productsPerPage;
  const currentProducts = filteredAndSortedProducts.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredAndSortedProducts.length / productsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const LoadingSkeleton = () => (
    <div className="products-grid">
      {[...Array(8)].map((_, index) => (
        <div key={index} className="product-card skeleton">
          <div className="image-wrapper skeleton-image"></div>
          <div className="skeleton-line medium"></div>
          <div className="skeleton-line short"></div>
          <div className="skeleton-line long"></div>
        </div>
      ))}
    </div>
  );

  if (error) {
    return (
      <div className="error-container">
        <div className="error-content">
          <div className="error-icon">🚫</div>
          <h2>Connection Error</h2>
          <p>{error}</p>
          <button 
            className="retry-btn"
            onClick={() => window.location.reload()}
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="modern-product-list">
      {/* Header Section */}
      <header className="catalog-header">
        <div className="header-content">
          <div className="title-section">
            <h1 className="main-title">Product Catalog</h1>
            <p className="subtitle">Discover our premium collection</p>
          </div>
          <div className="stats-badge">
            <span className="stat-number">{filteredAndSortedProducts.length}</span>
            <span className="stat-label">Products</span>
          </div>
        </div>
      </header>

      {/* Products Grid */}
      <section className="products-section">
        {isLoading ? (
          <LoadingSkeleton />
        ) : filteredAndSortedProducts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <h3>No products found</h3>
            <p>Try adjusting your search or filters</p>
            {searchTerm && (
              <button 
                className="clear-filters-btn"
                onClick={() => setSearchTerm('')}
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="products-grid">
              {currentProducts.map((product) => {
                const avgRating = calculateAvgRating(product.id);
                const reviewCount = getReviewCount(product.id);
                const isAddedToCart = addedToCartStates[product.id] || false;

                return (
                  <div 
                    key={product.id} 
                    className="product-card modern-card"
                    onClick={() => handleProductClick(product.id)}
                  >
                    {/* Image with overlay */}
                    <div className="image-container">
                      <img
                        src={product.imageUrl}
                        alt={product.title}
                        className="product-image"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop';
                        }}
                      />
                      
                      {/* Discount Badge */}
                      {product.discount > 0 && (
                        <div className="discount-ribbon">
                          -{product.discount}%
                        </div>
                      )}

                      {/* Stock indicator */}
                      <div className={`stock-indicator ${getStockClass(product.stockQuantity)}`}>
                        {product.stockQuantity <= 0 ? 'Out of Stock' : 
                         product.stockQuantity <= 10 ? 'Low Stock' : 'In Stock'}
                      </div>

                      {/* Rating Badge */}
                      {reviewCount > 0 && (
                        <div className="rating-badge">
                          ⭐ {avgRating.toFixed(1)}
                        </div>
                      )}
                    </div>

                    {/* Card content */}
                    <div className="card-content">
                      <h3 className="product-title">{product.title}</h3>
                      
                      {/* Star Rating */}
                      <StarRating 
                        rating={avgRating} 
                        reviewCount={reviewCount}
                      />
                      
                      <div className="price-section">
                        {product.discount > 0 ? (
                          <div className="discount-pricing">
                            <span className="current-price">${product.currentPrice?.toFixed(2)}</span>
                            <span className="original-price">${product.price.toFixed(2)}</span>
                            <span className="discount-save">
                              Save ${(product.price - (product.currentPrice || product.price)).toFixed(2)}
                            </span>
                          </div>
                        ) : (
                          <span className="current-price single">${product.price.toFixed(2)}</span>
                        )}
                      </div>

                      {/* Add to cart button */}
                      <button 
                        className={`add-to-cart-btn ${isAddedToCart ? 'added' : ''}`}
                        onClick={(e) => handleAddToCart(product, e)}
                        disabled={isAddedToCart || product.stockQuantity <= 0}
                      >
                        {isAddedToCart ? (
                          <>
                            <span className="btn-icon">✓</span> Added to Cart
                          </>
                        ) : product.stockQuantity <= 0 ? (
                          'Out of Stock'
                        ) : (
                          <>
                            <span className="btn-icon">+</span> Add to Cart
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Enhanced Pagination */}
            {totalPages > 1 && (
              <div className="modern-pagination">
                <button
                  className="pagination-btn"
                  onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                >
                  ← Previous
                </button>

                <div className="page-numbers">
                  {[...Array(totalPages)].map((_, index) => {
                    const pageNumber = index + 1;
                    // Show first, last, and pages around current page
                    if (
                      pageNumber === 1 ||
                      pageNumber === totalPages ||
                      (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
                    ) {
                      return (
                        <button
                          key={index}
                          className={`page-btn ${currentPage === pageNumber ? 'active' : ''}`}
                          onClick={() => handlePageChange(pageNumber)}
                        >
                          {pageNumber}
                        </button>
                      );
                    } else if (pageNumber === currentPage - 2 || pageNumber === currentPage + 2) {
                      return <span key={index} className="page-dots">...</span>;
                    }
                    return null;
                  })}
                </div>

                <button
                  className="pagination-btn"
                  onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Results info */}
      {!isLoading && filteredAndSortedProducts.length > 0 && (
        <div className="results-info">
          Showing {indexOfFirst + 1}-{Math.min(indexOfLast, filteredAndSortedProducts.length)} of {filteredAndSortedProducts.length} products
        </div>
      )}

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

export default ProductsList;