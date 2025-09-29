import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useParams } from "react-router-dom";
import Navbar from "./Components/Navbar";
import Footer from "./Pages/Footer";
import ProtectedRoute from "./Components/ProtectedRoute";
import ErrorBoundary from "./ErrorBoundary";

// Lazy-loaded components
const Login = lazy(() => import("./Components/Login"));
const Signup = lazy(() => import("./Components/Signup"));
const ForgotPassword = lazy(() => import("./Components/ForgetPassword"));
const ResetPassword = lazy(() => import("./Components/ResetPassword"));
const Home = lazy(() => import("./Components/Home"));
const Profile = lazy(() => import("./Pages/Profile"));
const ProductDetails = lazy(() => import("./Pages/ProductDetails"));
const Cart = lazy(() => import("./Pages/Cart"));
const MyOrders = lazy(() => import("./Pages/MyOrders"));
const Checkout = lazy(() => import("./Components/Checkout"));
const StripeProvider = lazy(() => import("./StripeProvider"));
const ProductsList = lazy(() => import("./Components/ProductsList"));
const NotFound = lazy(() => import("./Components/NotFound"));

// Wrapper for Checkout route (gets orderId from URL params)
function CheckoutWrapper() {
  const { orderId } = useParams();
  return (
    <StripeProvider>
      <Checkout orderId={orderId} />
    </StripeProvider>
  );
}

function App() {
  return (
    <>
      <Router>
        <Navbar />
        <ErrorBoundary>
          <Suspense fallback={<div style={{ textAlign: "center", padding: "2rem" }}>Loading...</div>}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Signup />} />
              <Route path="/forgotPassword" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/products" element={<ProductsList />} />
              <Route path="/products/:productId" element={<ProductDetails />} />
              <Route path="/cart" element={<Cart />} />

              {/* Protected Routes */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/checkout/:orderId"
                element={
                  <ProtectedRoute>
                    <CheckoutWrapper />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-orders"
                element={
                  <ProtectedRoute>
                    <MyOrders />
                  </ProtectedRoute>
                }
              />

              {/* Catch-all */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </Router>

      <Footer brandName="MegaMart" description="The best deals, delivered to your doorstep." />
    </>
  );
}

export default App;
