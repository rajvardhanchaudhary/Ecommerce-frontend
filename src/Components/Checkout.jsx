import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

const API_BASE = "https://localhost:7150/api";

const Checkout = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const token = localStorage.getItem("authToken");

  // Fetch order details
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`${API_BASE}/Order/${orderId}`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Failed to fetch order");

        const data = await res.json();
        setOrder(data.data); // using your backend response structure

      } catch (err) {
        console.error(err);
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    if (orderId) fetchOrder();
  }, [orderId, token]);

  // Handle COD
  const handleCOD = async () => {
  try {
    setLoading(true);
    const res = await fetch(`${API_BASE}/Payments/cod/${orderId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json(); // <--- log this
    console.log("COD Response:", data);

    if (!res.ok) throw new Error(data.error || "Failed to place COD order");

    alert("✅ COD order placed successfully!");
  } catch (err) {
    console.error(err);
    alert("❌ " + (err.message || "Something went wrong"));
  } finally {
    setLoading(false);
  }
};


  if (loading) return <p>Loading checkout...</p>;
  if (error) return <p style={{ color: "red" }}>❌ {error}</p>;
  if (!order) return <p>No order found.</p>;

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Checkout</h1>

      <div style={styles.orderSummary}>
        <h2>Order Summary</h2>
        {order.items?.map((item) => (
          <div key={item.productId} style={styles.itemRow}>
            <span>{item.quantity} x {item.productTitle || item.productId}</span>
            <span>${item.price}</span>
          </div>
        ))}
        <div style={{ ...styles.itemRow, fontWeight: "bold" }}>
          <span>Total:</span>
          <span>${order.totalAmount}</span>
        </div>
      </div>

      <button style={styles.codBtn} onClick={handleCOD}>
        Place COD Order
      </button>
    </div>
  );
};

export default Checkout;

const styles = {
  container: {
    maxWidth: 600,
    margin: "2rem auto",
    padding: "2rem",
    borderRadius: 10,
    boxShadow: "0 0 15px rgba(0,0,0,0.1)",
    backgroundColor: "#fff",
    fontFamily: "'Inter', sans-serif",
  },
  title: { textAlign: "center", marginBottom: "1.5rem" },
  orderSummary: {
    marginBottom: "2rem",
    padding: "1rem",
    border: "1px solid #eee",
    borderRadius: 8,
    backgroundColor: "#fafafa",
  },
  itemRow: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  codBtn: {
    padding: "0.8rem 1.5rem",
    fontSize: "1rem",
    borderRadius: 8,
    border: "none",
    backgroundColor: "#4CAF50",
    color: "#fff",
    cursor: "pointer",
    width: "100%",
  },
};
