import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/Cart.css";

const API_CART = "https://localhost:7150/api/Cart";
const API_ORDER = "https://localhost:7150/api/Order";

export default function Cart() {
  const [cart, setCart] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("Card");
  const navigate = useNavigate();

  const getToken = () => localStorage.getItem("authToken");

  // Sequential milestones
  const MILESTONES = [
    { threshold: 99, label: "Free Delivery", color: "#3b82f6" }, // blue
    { threshold: 999, label: "3% Discount", color: "#f97316" }, // orange
    { threshold: 1999, label: "5% Discount", color: "#facc15" }, // yellow
    { threshold: 4999, label: "10% Discount", color: "#10b981" }, // green
  ];

  const handleResponse = async (response) => {
    if (!response.ok) {
      const errorText = await response.text();
      let message;
      try {
        const errorJson = JSON.parse(errorText);
        message = errorJson.message || errorJson.error || "Unknown error";
      } catch {
        message = errorText;
      }
      throw new Error(`${response.status}: ${message}`);
    }
    return response.json();
  };

  const fetchCart = async () => {
    setLoading(true);
    try {
      const token = getToken();
      if (!token) {
        setError("You must log in first.");
        setLoading(false);
        return;
      }

      const res = await fetch(API_CART, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        setError("Session expired. Please log in again.");
        localStorage.removeItem("authToken");
        navigate("/login");
        return;
      }

      const data = await handleResponse(res);

      if (data.success) {
        setCart({ items: data.data.items, grandTotal: data.data.grandTotal });
        setError("");
      } else {
        setError(data.message || "Failed to load cart");
      }
    } catch (err) {
      console.error(err);
      if (err.message.includes("401")) {
        localStorage.removeItem("authToken");
        navigate("/login");
      } else {
        setError(`Failed to load cart: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, newQuantity) => {
    try {
      const token = getToken();
      if (!token) {
        navigate("/login");
        return;
      }

      if (newQuantity < 1) {
        const res = await fetch(`${API_CART}/items/${itemId}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) throw new Error("401");
        await handleResponse(res);
        setCart((prev) => ({
          ...prev,
          items: prev.items.filter((item) => item.id !== itemId),
        }));
      } else {
        const item = cart.items.find((i) => i.id === itemId);
        const updatedItem = { ...item, quantity: newQuantity };
        const res = await fetch(`${API_CART}/items/${itemId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(updatedItem),
        });
        if (res.status === 401) throw new Error("401");
        await handleResponse(res);
        setCart((prev) => ({
          ...prev,
          items: prev.items.map((i) =>
            i.id === itemId
              ? {
                  ...i,
                  quantity: newQuantity,
                  totalPrice: i.pricePerUnit * newQuantity,
                }
              : i
          ),
        }));
      }
    } catch (err) {
      console.error(err);
      if (err.message.includes("401")) {
        localStorage.removeItem("authToken");
        navigate("/login");
      }
    }
  };

  const totals = useMemo(() => {
    const subtotal =
      cart?.items?.reduce((acc, i) => acc + i.pricePerUnit * i.quantity, 0) || 0;

    let deliveryCharge = 9;
    let discount = 0;

    MILESTONES.forEach((m) => {
      if (subtotal >= m.threshold) {
        if (m.label === "Free Delivery") deliveryCharge = 0;
        else {
          discount = subtotal * parseFloat(m.label) / 100 || discount;
        }
      }
    });

    const finalGrandTotal = (subtotal - discount + deliveryCharge).toFixed(2);

    const shippingProgress =
      Math.min(subtotal / MILESTONES[MILESTONES.length - 1].threshold, 1) * 100;

    const nextMilestone = MILESTONES.find((m) => subtotal < m.threshold);
    const remainingAmount = nextMilestone
      ? (nextMilestone.threshold - subtotal).toFixed(2)
      : 0;

    return {
      subtotal,
      discount,
      deliveryCharge,
      finalGrandTotal,
      shippingProgress,
      remainingAmount,
      nextMilestone,
    };
  }, [cart]);

  useEffect(() => {
    fetchCart();
  }, []);

  const handleCheckout = async () => {
    try {
      const token = getToken();
      if (!token) {
        navigate("/login");
        return;
      }

      const orderRequest = {
        paymentMethod,
        totalAmount: totals.finalGrandTotal,
        items: cart.items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          price: i.pricePerUnit,
        })),
      };

      const res = await fetch(API_ORDER, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(orderRequest),
      });

      const data = await handleResponse(res);

      if (data.success) {
        navigate(`/checkout/${data.id}`, {
          state: { orderData: data, cartItems: cart.items },
        });
      } else {
        setError(data.message || "Failed to create order");
      }
    } catch (err) {
      console.error(err);
      setError(`Checkout failed: ${err.message}`);
    }
  };

  return (
    <div className="cart-container">
      <div className="cart-header">
        <h1>Shopping Cart</h1>
      </div>

      {loading && <p>Loading your cart...</p>}

      {/* Sequential Milestone Tracker */}
      <div className="shipping-banner">
        <p>Your progress:</p>
        <div className="milestone-bar">
          {MILESTONES.map((m, index) => {
            const reached = totals.subtotal >= m.threshold;
            return (
              <div key={index} className="milestone-point-container">
                <div
                  className={`milestone-point ${reached ? "reached" : ""}`}
                  style={{
                    left: `${
                      (m.threshold / MILESTONES[MILESTONES.length - 1].threshold) *
                      100
                    }%`,
                    backgroundColor: reached ? m.color : "#e5e7eb",
                    borderColor: reached ? m.color : "#9ca3af",
                  }}
                  title={`${m.label} at $${m.threshold}`}
                ></div>
                <span
                  className={`milestone-label ${reached ? "reached" : ""}`}
                  style={{ color: reached ? m.color : "#555" }}
                >
                  {m.label}
                </span>
              </div>
            );
          })}
          <div
            className="milestone-progress"
            style={{
              width: `${totals.shippingProgress}%`,
            }}
          ></div>
        </div>

        {totals.nextMilestone && (
          <p>
            Spend <strong>${totals.remainingAmount}</strong> more to unlock{" "}
            <strong>{totals.nextMilestone.label}</strong>!
          </p>
        )}
      </div>

      {/* Cart Table */}
      <table>
        <thead>
          <tr>
            <th>Product</th>
            <th className="price-cell">Price</th>
            <th className="quantity-cell">Quantity</th>
            <th className="total-cell">Total</th>
          </tr>
        </thead>
        <tbody>
          {cart?.items?.map((item) => (
            <tr key={item.id}>
              <td
                className="product-cell"
                style={{ cursor: "pointer" }}
                onClick={() => navigate(`/products/${item.productId}`)}
              >
                <img
                  src={
                    item.imageUrl ||
                    "https://via.placeholder.com/80x100?text=No+Image"
                  }
                  alt={item.productTitle}
                  className="product-img"
                />
                <div className="product-info">
                  <p className="product-name">{item.productTitle}</p>
                  <p className="product-color">SKU: {item.sku}</p>
                  <p className="in-stock">
                    • In Stock ({item.stockQuantity} Pcs)
                  </p>
                </div>
              </td>
              <td className="price-cell">${item.pricePerUnit.toFixed(2)}</td>
              <td className="quantity-cell">
                <div className="quantity-controls">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  >
                    −
                  </button>
                  <span style={{ padding: 7 }}>{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  >
                    +
                  </button>
                </div>
              </td>
              <td className="total-cell">
                ${(item.pricePerUnit * item.quantity).toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {!loading && !cart?.items?.length && (
        <p className="empty-cart">Your cart is empty.</p>
      )}

      <div className="cart-footer">
        <button className="continue-shopping" onClick={() => navigate("/")}>
          CONTINUE SHOPPING
        </button>
        <div className="subtotal-container">
          <p>Sub Total: ${totals.subtotal.toFixed(2)}</p>
          {totals.discount > 0 && <p>Discount: -${totals.discount.toFixed(2)}</p>}
          <p>Delivery Charge: ${totals.deliveryCharge}</p>
          <p>
            Grand Total: <strong>${totals.finalGrandTotal}</strong>
          </p>
          <p className="tax-note">Excl. Tax</p>

          <button className="checkout-btn" onClick={handleCheckout}>
            PLACE ORDER
          </button>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}
    </div>
  );
}
