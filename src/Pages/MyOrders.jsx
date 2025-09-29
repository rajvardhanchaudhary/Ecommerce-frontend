import React, { useEffect, useState } from "react";
import "../Styles/MyOrders.css"; 
import { useNavigate } from "react-router-dom";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const res = await fetch("https://localhost:7150/api/Order/my-orders", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!res.ok) throw new Error("Failed to fetch orders");

        const data = await res.json();
        if (data.success) {
          setOrders(data.data);
        }
      } catch (err) {
        console.error("Error fetching orders:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [navigate]);

  if (loading) return <div className="orders-container">Loading orders...</div>;

  if (!orders.length)
    return <div className="orders-container">No orders found.</div>;

  return (
    <div className="orders-container">
      <h2>My Orders</h2>
      {orders.map((order) => (
        <div key={order.id} className="order-card">
          <div className="order-header">
            <span>Order ID: {order.id}</span>
            <span>Status: {order.status}</span>
            <span>Date: {new Date(order.orderDate).toLocaleString()}</span>
          </div>
          <div className="order-items">
            {order.items.map((item) => (
              <div key={item.id} className="order-item">
                <span>Product ID: {item.productId}</span>
                <span>Quantity: {item.quantity}</span>
                <span>Price: ${item.price.toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="order-total">
            Total: ${order.totalAmount.toFixed(2)}
          </div>
        </div>
      ))}
    </div>
  );
};

export default MyOrders;
