import React, { useState, useEffect } from "react";

const AddressModal = ({ showAddressModal, setShowAddressModal, selectedAddress, onSave }) => {
  const [addressForm, setAddressForm] = useState({
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
  });

  const [loading, setLoading] = useState(false);

  // Initialize form if editing
  useEffect(() => {
    if (selectedAddress) setAddressForm(selectedAddress);
  }, [selectedAddress]);

  // Auto-fetch city/state/country when zipCode changes
  useEffect(() => {
    const zip = addressForm.zipCode;
    if (zip.length === 6) {
      setLoading(true);
      fetch(`http://www.postalpincode.in/api/pincode/${zip}`)
        .then((res) => res.json())
        .then((data) => {
          if (data[0].Status === "Success") {
            const postOffice = data[0].PostOffice[0];
            setAddressForm((prev) => ({
              ...prev,
              city: postOffice.District,
              state: postOffice.State,
              country: postOffice.Country,
            }));
          } else {
            setAddressForm((prev) => ({
              ...prev,
              city: "",
              state: "",
              country: "",
            }));
          }
        })
        .catch((err) => console.error("Error fetching pincode data:", err))
        .finally(() => setLoading(false));
    } else {
      setAddressForm((prev) => ({
        ...prev,
        city: "",
        state: "",
        country: "",
      }));
    }
  }, [addressForm.zipCode]);

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setAddressForm((prev) => ({ ...prev, [name]: value }));
  };

  const saveAddress = () => {
    onSave(addressForm);
    setShowAddressModal(false);
  };

  if (!showAddressModal) return null;

  return (
    <div className="modal">
      <div className="modal-content">
        <h3>{selectedAddress ? "Edit Address" : "Add Address"}</h3>
        {["street", "city", "state", "zipCode", "country"].map((field) => (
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
        {loading && <p style={{ color: "blue" }}>Fetching location...</p>}
        <div className="modal-actions">
          <button onClick={saveAddress}>Save</button>
          <button onClick={() => setShowAddressModal(false)}>Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default AddressModal;
