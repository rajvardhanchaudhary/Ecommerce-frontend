import React, { useEffect, useState } from "react";
import "../Styles/Profile.css";
import { FaUser, FaBox, FaHome } from "react-icons/fa";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [activeTab, setActiveTab] = useState("profile");

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(false);

  const [showAddressModal, setShowAddressModal] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [addressForm, setAddressForm] = useState({
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: ""
  });
  const [pincodeLoading, setPincodeLoading] = useState(false);

  // Fetch user profile
  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch("https://localhost:7150/api/Auth/My-Profile", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        if (res.ok) {
          const result = await res.json();
          if (result.success && result.data) {
            setUser(result.data);
            setFormData(result.data);
          }
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  // Fetch orders
  useEffect(() => {
    if (activeTab !== "orders") return;
    const fetchOrders = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) return;
      setOrdersLoading(true);
      try {
        const res = await fetch("https://localhost:7150/api/Order/my-orders", {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        });
        if (!res.ok) throw new Error("Failed to fetch orders");
        const data = await res.json();
        if (data.success) setOrders(data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setOrdersLoading(false);
      }
    };
    fetchOrders();
  }, [activeTab]);

  // Fetch addresses
  useEffect(() => {
    if (activeTab !== "addresses") return;
    const fetchAddresses = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) return;
      setAddressesLoading(true);
      try {
        const res = await fetch("https://localhost:7150/api/Address/my-addresses", {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        });
        if (!res.ok) throw new Error("Failed to fetch addresses");
        const data = await res.json();
        if (data.success) setAddresses(data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setAddressesLoading(false);
      }
    };
    fetchAddresses();
  }, [activeTab]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveProfile = async () => {
    const token = localStorage.getItem("authToken");
    try {
      const res = await fetch("https://localhost:7150/api/Auth/UpdateProfile", {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        const result = await res.json();
        if (result.success) {
          setUser(formData);
          setEditing(false);
          alert("Profile updated successfully!");
        } else alert("Failed to update profile");
      }
    } catch (err) {
      console.error(err);
      alert("Network error");
    }
  };

  const handleCancelProfile = () => {
    setEditing(false);
    setFormData(user);
  };

  // Address modal handlers
  const openAddressModal = (addr = null) => {
    setSelectedAddress(addr);
    if (addr) {
      setAddressForm(addr);
    } else {
      setAddressForm({ street: "", city: "", state: "", zipCode: "", country: "" });
    }
    setShowAddressModal(true);
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setAddressForm(prev => ({ ...prev, [name]: value }));
  };

  // Auto-fill city/state/country when zipCode changes
  useEffect(() => {
    const zip = addressForm.zipCode;
    if (zip.length === 6) {
      setPincodeLoading(true);
      fetch(`https://api.postalpincode.in/pincode/${zip}`)
        .then(res => res.json())
        .then(data => {
          if (data[0].Status === "Success") {
            const postOffice = data[0].PostOffice[0];
            setAddressForm(prev => ({
              ...prev,
              city: postOffice.District,
              state: postOffice.State,
              country: postOffice.Country
            }));
          } else {
            setAddressForm(prev => ({
              ...prev,
              city: "",
              state: "",
              country: ""
            }));
          }
        })
        .catch(err => console.error("Error fetching pincode data:", err))
        .finally(() => setPincodeLoading(false));
    } else {
      setAddressForm(prev => ({
        ...prev,
        city: "",
        state: "",
        country: ""
      }));
    }
  }, [addressForm.zipCode]);

  const saveAddress = async () => {
    const token = localStorage.getItem("authToken");
    try {
      const url = selectedAddress
        ? `https://localhost:7150/api/Address/${selectedAddress.id}`
        : "https://localhost:7150/api/Address";
      const method = selectedAddress ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(addressForm),
      });
      const result = await res.json();
      if (result.success) {
        setAddresses(prev => {
          if (selectedAddress) {
            return prev.map(a => (a.id === result.data.id ? result.data : a));
          } else {
            return [...prev, result.data];
          }
        });
        setShowAddressModal(false);
      } else {
        alert("Failed to save address");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteAddress = async (id) => {
    const token = localStorage.getItem("authToken");
    try {
      const res = await fetch(`https://localhost:7150/api/Address/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      if (result.success) {
        setAddresses(prev => prev.filter(a => a.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const setDefaultAddress = async (id) => {
    const token = localStorage.getItem("authToken");
    try {
      const res = await fetch(`https://localhost:7150/api/Address/set-default/${id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      const result = await res.json();
      if (result.success) {
        setAddresses(prev => prev.map(a => ({ ...a, isDefault: a.id === id })));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="profile-container">Loading profile...</div>;
  if (!user) return <div className="profile-container">No profile found. Please log in.</div>;

  return (
    <div className="profile-container">
      <div className="profile-layout">
        {/* Sidebar */}
        <div className="sidebar">
          <div className="user-header">
           <div className="avatar">
  {user.avatar ? (
    <img src={user.avatar} alt="Avatar" />
  ) : (
    <span className="avatar-text">{user.userName.slice(0, 2).toUpperCase()}</span>
  )}
</div>

            <div className="user-info">
              <p>Hello</p>
              <h3>{user.userName}</h3>
            </div>
          </div>
          <nav className="menu">
            <ul>
             <li
  className={activeTab === "profile" ? "active" : ""}
  onClick={() => setActiveTab("profile")}
>
  <FaUser /> My Accounts
</li>
<li
  className={activeTab === "orders" ? "active" : ""}
  onClick={() => setActiveTab("orders")}
>
  <FaBox /> My Orders
</li>
<li
  className={activeTab === "addresses" ? "active" : ""}
  onClick={() => setActiveTab("addresses")}
>
  <FaHome /> My Addresses
</li>

            </ul>
          </nav>
        </div>

        {/* Main Content */}
        <div className="main-content">
          {/* Profile */}
          {activeTab === "profile" && (
            <>
              <h2>Personal Information</h2>
              <button onClick={() => setEditing(true)} className="edit-btn">🖋️ Change Profile</button>
              <div className="form-section">
                <div className="input-group">
                  <label>Name</label>
                  {editing ? <input type="text" name="userName" value={formData.userName} onChange={handleInputChange} /> : <p>{user.userName}</p>}
                </div>
                <div className="input-group">
                  <label>Email</label>
                  {editing ? <input type="email" name="email" value={formData.email} onChange={handleInputChange} /> : <p>{user.email}</p>}
                </div>
                {editing && (
                  <div className="action-buttons">
                    <button onClick={handleSaveProfile} className="save-btn">Save</button>
                    <button onClick={handleCancelProfile} className="cancel-btn">Cancel</button>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Orders */}
          {activeTab === "orders" && (
            <>
              <h2>My Orders</h2>
              {ordersLoading ? <p>Loading...</p> :
                orders.length === 0 ? <p>No orders found.</p> :
                  orders.map(order => (
                    <div key={order.id} className="order-card">
                      <div>Order ID: {order.id}</div>
                      <div>Status: {order.status}</div>
                      <div>Date: {new Date(order.orderDate).toLocaleString()}</div>
                      {order.items.map(item => (
                        <div key={item.id}>
                          {item.productId} - Qty: {item.quantity} - ${item.price.toFixed(2)}
                        </div>
                      ))}
                      <div>Total: ${order.totalAmount.toFixed(2)}</div>
                    </div>
                  ))
              }
            </>
          )}

          {/* Addresses */}
          {activeTab === "addresses" && (
            <div id="addr-container">
              <h2>My Addresses</h2>
              <button onClick={() => openAddressModal()} className="addr-add-btn">+ Add Address</button>

              {addressesLoading ? (
                <p>Loading...</p>
              ) : addresses.length === 0 ? (
                <p>No addresses found.</p>
              ) : (
                addresses.map(addr => (
                  <div key={addr.id} className={`addr-card ${addr.isDefault ? "addr-default" : ""}`}>
                    <p>{addr.street}, {addr.city}, {addr.state}, {addr.zipCode}, {addr.country}</p>

                    {addr.isDefault && <span className="addr-badge">Default</span>}

                    <div className="addr-actions">
                      <button onClick={() => openAddressModal(addr)} className="addr-edit-btn">Edit</button>
                      <button onClick={() => deleteAddress(addr.id)} className="addr-delete-btn">Delete</button>
                      {!addr.isDefault && (
                        <button onClick={() => setDefaultAddress(addr.id)} className="addr-set-default-btn">Set as Default</button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

        </div>
      </div>

      {/* Address Modal */}
      {showAddressModal && (
        <div className="modal">
          <div className="modal-content">
            <h3>{selectedAddress ? "Edit Address" : "Add Address"}</h3>
            {["Flat/ House no./ Building name","zipCode", "city", "state", "country"].map(field => (
              <div key={field} className="input-group">
                <label>{field.charAt(0).toUpperCase() + field.slice(1)}</label>
                <input
                  name={field}
                  value={addressForm[field]}
                  onChange={handleAddressChange}
                  disabled={field === "city" || field === "state" || field === "country"}
                />
              </div>
            ))}
            {pincodeLoading && <p style={{ color: "blue" }}>Fetching location...</p>}
            <div className="modal-actions">
              <button onClick={saveAddress}>Save</button>
              <button onClick={() => setShowAddressModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
