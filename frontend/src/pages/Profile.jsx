import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Profile = ({ user }) => {
  const [profile, setProfile] = useState(null);
  const [hasProfile, setHasProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    phone_number: "",
    district: "",
    address: "",
    farm_name: "",
    farm_type: "",
    farm_size: "",
    preferred_delivery_time: "",
  });

  const bangladeshDistricts = [
    "Dhaka", "Chittagong", "Rajshahi", "Khulna", "Barisal", "Sylhet", 
    "Rangpur", "Mymensingh", "Comilla", "Narayanganj", "Gazipur", "Tangail",
    "Jamalpur", "Bogra", "Pabna", "Dinajpur", "Jessore", "Kushtia",
    "Faridpur", "Madaripur", "Gopalganj", "Shariatpur", "Rajbari",
    "Manikganj", "Munshiganj", "Kishoreganj", "Netrokona", "Sherpur",
    "Cox's Bazar", "Feni", "Brahmanbaria", "Chandpur", "Lakshmipur",
    "Noakhali", "Rangamati", "Bandarban", "Khagrachari", "Satkhira",
    "Bagerhat", "Jhenaidah", "Magura", "Narail", "Chuadanga", "Meherpur",
    "Pirojpur", "Jhalokati", "Patuakhali", "Barguna", "Bhola",
    "Habiganj", "Moulvibazar", "Sunamganj", "Panchagarh", "Thakurgaon",
    "Nilphamari", "Lalmonirhat", "Kurigram", "Gaibandha", "Sirajganj",
    "Natore", "Naogaon", "Chapainawabganj", "Joypurhat"
  ];

  const farmTypes = ["crops", "livestock", "dairy", "fish", "mixed"];

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchProfile();
  }, [user, navigate]);

  const fetchProfile = async () => {
    try {
      const res = await axios.get("/api/profile");
      if (res.data.hasProfile) {
        setProfile(res.data.profile);
        setHasProfile(true);
        setFormData({
          full_name: res.data.profile.full_name || "",
          phone_number: res.data.profile.phone_number || "",
          district: res.data.profile.district || "",
          address: res.data.profile.address || "",
          farm_name: res.data.profile.farm_name || "",
          farm_type: res.data.profile.farm_type || "",
          farm_size: res.data.profile.farm_size || "",
          preferred_delivery_time: res.data.profile.preferred_delivery_time || "",
        });
      }
    } catch (err) {
      if (err.response?.status === 404) {
        setHasProfile(false);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validation
    if (!formData.full_name || !formData.phone_number || !formData.district || !formData.address) {
      setError("Please fill in all required fields");
      return;
    }

    if (user.role === "farmer" && (!formData.farm_name || !formData.farm_type)) {
      setError("Farmers must provide farm name and type");
      return;
    }

    try {
      if (hasProfile) {
        const res = await axios.put("/api/profile", formData);
        setProfile(res.data.profile);
        setSuccess("Profile updated successfully!");
      } else {
        const res = await axios.post("/api/profile", formData);
        setProfile(res.data.profile);
        setHasProfile(true);
        setSuccess("Profile created successfully!");
      }
    } catch (err) {
      setError(err.response?.data?.message || "An error occurred");
    }
  };

  if (!user) {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <p className="text-xl">Loading profile...</p>
      </div>
    );
  }

  const getProfileCompletion = () => {
    if (!hasProfile) return 0;
    const requiredFields = user.role === "farmer" 
      ? ["full_name", "phone_number", "district", "address", "farm_name", "farm_type"]
      : ["full_name", "phone_number", "district", "address"];
    
    const completedFields = requiredFields.filter(field => formData[field]).length;
    return Math.round((completedFields / requiredFields.length) * 100);
  };

  return (
    <div className="min-h-[80vh] py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white p-6 rounded shadow-md">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              {hasProfile ? "Edit Profile" : "Create Your Profile"}
            </h2>
            <p className="text-gray-600">
              Role: <span className="font-semibold capitalize">{user.role}</span>
            </p>
            {hasProfile && (
              <div className="mt-3">
                <p className="text-sm text-gray-600 mb-1">
                  Profile Completion: {getProfileCompletion()}%
                </p>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full transition-all"
                    style={{ width: `${getProfileCompletion()}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Basic Information */}
            <div>
              <h3 className="text-xl font-semibold mb-3 text-gray-700">
                Basic Information
              </h3>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    className="border p-2 w-full rounded"
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="phone_number"
                    value={formData.phone_number}
                    onChange={handleChange}
                    className="border p-2 w-full rounded"
                    placeholder="01XXXXXXXXX"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    District *
                  </label>
                  <select
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    className="border p-2 w-full rounded"
                    required
                  >
                    <option value="">Select District</option>
                    {bangladeshDistricts.map((district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Address *
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="border p-2 w-full rounded"
                    placeholder="Enter your complete address"
                    rows="3"
                    required
                  ></textarea>
                </div>
              </div>
            </div>

            {/* Farmer-specific fields */}
            {user.role === "farmer" && (
              <div>
                <h3 className="text-xl font-semibold mb-3 text-gray-700">
                  Farm Information
                </h3>
                
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Farm Name *
                    </label>
                    <input
                      type="text"
                      name="farm_name"
                      value={formData.farm_name}
                      onChange={handleChange}
                      className="border p-2 w-full rounded"
                      placeholder="e.g., Green Valley Farm"
                      required={user.role === "farmer"}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Farm Type *
                    </label>
                    <select
                      name="farm_type"
                      value={formData.farm_type}
                      onChange={handleChange}
                      className="border p-2 w-full rounded"
                      required={user.role === "farmer"}
                    >
                      <option value="">Select Farm Type</option>
                      {farmTypes.map((type) => (
                        <option key={type} value={type}>
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Farm Size (in acres)
                    </label>
                    <input
                      type="number"
                      name="farm_size"
                      value={formData.farm_size}
                      onChange={handleChange}
                      className="border p-2 w-full rounded"
                      placeholder="e.g., 5.5"
                      step="0.1"
                      min="0"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Customer-specific fields */}
            {user.role === "customer" && (
              <div>
                <h3 className="text-xl font-semibold mb-3 text-gray-700">
                  Delivery Preferences
                </h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Preferred Delivery Time
                  </label>
                  <select
                    name="preferred_delivery_time"
                    value={formData.preferred_delivery_time}
                    onChange={handleChange}
                    className="border p-2 w-full rounded"
                  >
                    <option value="">Select Preferred Time</option>
                    <option value="morning">Morning (8 AM - 12 PM)</option>
                    <option value="afternoon">Afternoon (12 PM - 5 PM)</option>
                    <option value="evening">Evening (5 PM - 8 PM)</option>
                    <option value="anytime">Anytime</option>
                  </select>
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 transition"
              >
                {hasProfile ? "Update Profile" : "Create Profile"}
              </button>
              
              {hasProfile && (
                <button
                  type="button"
                  onClick={() => navigate("/")}
                  className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600 transition"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
