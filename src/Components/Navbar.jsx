// src/components/Navbar.js
import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import { FaMapMarkerAlt, FaBox, FaGift } from "react-icons/fa";
import "../Styles/Navbar.css";
import SearchBar from "../Pages/SearchBar"; // ✅ import reusable search

const Navbar = () => {
  const navigate = useNavigate();
  const { user, isLoggedIn, logout } = useContext(UserContext);
  const [defaultAddress, setDefaultAddress] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openCategory, setOpenCategory] = useState(null);

  // Fetch default address when logged in
  useEffect(() => {
    const fetchDefaultAddress = async () => {
      const token = localStorage.getItem("authToken");
      if (token) {
        try {
          const res = await fetch(
            "https://localhost:7150/api/Address/my-addresses",
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );

          if (res.ok) {
            const result = await res.json();
            if (result.success && Array.isArray(result.data)) {
              const def = result.data.find((addr) => addr.isDefault);
              if (def) {
                setDefaultAddress(def);
              }
            }
          }
        } catch (err) {
          console.error("Error fetching default address:", err);
        }
      }
    };

    if (isLoggedIn) fetchDefaultAddress();
  }, [isLoggedIn]);

  const categories = [
    {
      name: "Groceries",
      subs: ["Fresh Fruits", "Vegetables", "Dairy", "Bakery"],
    },
    {
      name: "Premium Fruits",
      subs: ["Mangoes", "Apples", "Grapes", "Oranges"],
    },
    {
      name: "Home & Kitchen",
      subs: ["Cookware", "Utensils", "Storage", "Cleaning"],
    },
    { name: "Fashion", subs: ["Men", "Women", "Kids", "Accessories"] },
    {
      name: "Electronics",
      subs: ["Mobiles", "Laptops", "Tablets", "Wearables"],
    },
    { name: "Beauty", subs: ["Skincare", "Makeup", "Haircare", "Fragrance"] },
    {
      name: "Home Improvement",
      subs: ["Tools", "Lighting", "Paint", "Furniture"],
    },
    {
      name: "Sports, Toys & Luggage",
      subs: ["Sports", "Toys", "Luggage", "Outdoor"],
    },
  ];

  const toggleCategory = (categoryName) => {
    setOpenCategory(openCategory === categoryName ? null : categoryName);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
    setOpenCategory(null);
  };

  return (
    <>
      {/* Top Bar (Desktop Only) */}
      <div className="top-bar">
        <span>Welcome to worldwide Megamart!</span>
        <div className="top-links">
          <p>
            <FaMapMarkerAlt style={{ marginRight: "5px" }} />
            Deliver to{" "}
            <strong>{defaultAddress?.zipCode || "Select Address"}</strong>
          </p>
          <span onClick={() => navigate("/track")}>
            <FaBox style={{ marginRight: "5px" }} /> Track your order
          </span>
          <span onClick={() => navigate("/offers")}>
            <FaGift style={{ marginRight: "5px" }} /> All Offers
          </span>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className="navbar">
        <div className="nav-left">
          <div
            className="nav-brand"
            onClick={() => navigate("/")}
            style={{ cursor: "pointer" }}
          >
            MegaMart
          </div>

          {/* ✅ Desktop Search Bar */}
          <div className="desktop-only">
            <SearchBar />
          </div>
        </div>

        <div className="nav-right">
          {/* Auth */}
          {isLoggedIn ? (
            <div className="profile-controls">
              <button className="avatar-button">
                {user?.userName?.substring(0, 2).toUpperCase() || "??"}
              </button>

              <div className="dropdown-menu">
                <div className="dropdown-header">
                  <strong>{user?.userName || "User"}</strong>
                  <span className="user-email">
                    {user?.email || "Loading..."}
                  </span>
                </div>

                <ul className="dropdown-list">
                  <li>
                    <button
                      onClick={() => {
                        navigate("/profile");
                      }}
                    >
                      {/* Profile Icon */}
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                      My Profile
                    </button>
                  </li>
                </ul>

                <hr />

                <button className="btn-logout" onClick={logout}>
                  {/* Logout Icon */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                    <polyline points="16 17 21 12 16 7"></polyline>
                    <line x1="21" y1="12" x2="9" y2="12"></line>
                  </svg>
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <span
              onClick={() => navigate("/login")}
              style={{ cursor: "pointer", fontSize: "0.9rem" }}
            >
              Sign In
            </span>
          )}

          {/* ✅ Mobile Search Bar */}
          <div className="mobile-only mobile-search-bar">
            <SearchBar mobile />
          </div>

          {/* Cart */}
          <span
            onClick={() => navigate("/cart")}
            className="cart-btn"
            style={{ cursor: "pointer", whiteSpace: "nowrap" }}
          >
            🛒 Cart
          </span>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="mobile-menu-overlay" onClick={closeMenu}>
          <div className="mobile-menu" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-menu-header">
              <h3>Categories</h3>
              <button className="mobile-menu-close" onClick={closeMenu}>
                ✕
              </button>
            </div>

            <div className="mobile-menu-section">
              {categories.map((category) => (
                <div key={category.name}>
                  <button
                    className="mobile-menu-category"
                    onClick={() => toggleCategory(category.name)}
                  >
                    {category.name}
                    <span style={{ transition: "transform 0.2s" }}>
                      {openCategory === category.name ? "▲" : "▼"}
                    </span>
                  </button>

                  {openCategory === category.name && (
                    <div>
                      {category.subs.map((sub) => (
                        <button
                          key={sub}
                          className="mobile-menu-subitem"
                          onClick={() => {
                            navigate(
                              `/${category.name
                                .toLowerCase()
                                .replace(/ /g, "-")}/${sub
                                .toLowerCase()
                                .replace(/ /g, "-")}`
                            );
                            closeMenu();
                          }}
                        >
                          {sub}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Category Bar (Desktop Only) */}
      <div className="category-bar">
        {categories.map((category) => (
          <div key={category.name} className="category-item-container">
            <span className="category-item">
              {category.name} <span className="arrow">⬇</span>
            </span>

            <div className="category-dropdown">
              <ul>
                {category.subs.map((sub) => (
                  <li
                    key={sub}
                    onClick={() =>
                      navigate(
                        `/${category.name
                          .toLowerCase()
                          .replace(/ /g, "-")}/${sub
                          .toLowerCase()
                          .replace(/ /g, "-")}`
                      )
                    }
                  >
                    {sub}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default Navbar;
