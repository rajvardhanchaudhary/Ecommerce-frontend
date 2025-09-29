import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/SmartphoneDeals.css";

const SmartphoneDeals = () => {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDeals = async () => {
      try {
        const res = await fetch(
          "https://localhost:7150/api/ProductCategory/category/F9F621B8-476B-4027-AF7B-170EB59EA44F/products"
        );
        const result = await res.json();
        if (result.success && result.data) {
          const formattedDeals = result.data.map((product) => ({
            id: product.id,
            name: product.title,
            discountedPrice: product.currentPrice || product.price,
            originalPrice: product.price,
            savings: Math.max(0, product.price - product.currentPrice),
            image: product.imageUrl,
          }));
          setDeals(formattedDeals);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDeals();
  }, []);

  if (loading) return <div className="smartphone-deals-container">Loading deals...</div>;

  return (
    <div className="smartphone-deals-container">
      <div className="smartphone-deals-header">
        <h1 className="deals-title">🔥 Grab the Best Smartphone Deals</h1>
        <button className="smartphone-view-all" onClick={() => navigate("/products")}>
          View All
        </button>
      </div>

      <div className="deals-list">
        {deals.map((deal, idx) => (
          <div
            key={deal.id}
            className="deal-item"
            style={{ animationDelay: `${idx * 0.1}s` }}
            onClick={() => navigate(`/products/${deal.id}`)}
          >
            <div className="product-image-1">
              <img src={deal.image} alt={deal.name} />
              {deal.savings > 0 && (
                <div className="discount-badge">
                  -{Math.round((deal.savings / deal.originalPrice) * 100)}%
                </div>
              )}
            </div>
            <div className="product-details">
              <div className="product-name">{deal.name}</div>
              <div className="price-section">
                <span className="discounted-price">${deal.discountedPrice.toLocaleString()}</span>
                <span className="original-price">${deal.originalPrice.toLocaleString()}</span>
              </div>
              {deal.savings > 0 && <div className="savings">Save ${deal.savings.toLocaleString()}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SmartphoneDeals;
