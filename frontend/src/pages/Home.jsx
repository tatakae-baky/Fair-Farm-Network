import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const Home = ({ user, error }) => {
  const [profileStatus, setProfileStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      checkProfile();
    } else {
      setLoading(false);
    }
  }, [user]);

  const checkProfile = async () => {
    try {
      const res = await axios.get("/api/profile");
      setProfileStatus(res.data);
    } catch (err) {
      if (err.response?.status === 404) {
        setProfileStatus({ hasProfile: false });
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading && user) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <p className="text-xl">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-lg">
        {error && <p className="text-red-500 mb-4">{error}</p>}
        {user ? (
          <div>
            <h2 className="text-2xl font-bold mb-4 text-gray-800">
              Welcome, {user.name}!
            </h2>
            <p className="text-gray-600 mb-2">Email: {user.email}</p>
            <p className="text-gray-600 mb-6">
              Role: <span className="font-semibold capitalize">{user.role}</span>
            </p>

            {profileStatus && !profileStatus.hasProfile && (
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
                <div className="flex items-center">
                  <div>
                    <p className="text-yellow-800 font-semibold mb-1">
                      Complete Your Profile
                    </p>
                    <p className="text-yellow-700 text-sm mb-3">
                      You haven't created your profile yet. Complete it to start {user.role === 'farmer' ? 'selling your products' : 'buying from local farmers'}.
                    </p>
                    <Link
                      to="/profile"
                      className="inline-block bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 text-sm font-medium"
                    >
                      Create Profile Now
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {profileStatus && profileStatus.hasProfile && !profileStatus.profile.profile_completed && (
              <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-4">
                <div>
                  <p className="text-blue-800 font-semibold mb-1">
                    Profile Incomplete
                  </p>
                  <p className="text-blue-700 text-sm mb-3">
                    Your profile is not fully completed. Please fill in all required information.
                  </p>
                  <Link
                    to="/profile"
                    className="inline-block bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 text-sm font-medium"
                    >
                    Complete Profile
                  </Link>
                </div>
              </div>
            )}

            {profileStatus && profileStatus.hasProfile && profileStatus.profile.profile_completed && (
              <div className="bg-green-50 border-l-4 border-green-400 p-4">
                <p className="text-green-800 font-semibold">
                  ✓ Profile Complete
                </p>
                <p className="text-green-700 text-sm mt-1">
                  Your profile is all set! {user.role === 'farmer' ? 'You can now start listing your products.' : 'You can now start browsing and ordering products.'}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-3 text-gray-800">
              Welcome to Fair Farm Network
            </h2>
            <p className="text-gray-600 mb-6">
              Connecting farmers directly with customers
            </p>
            <div className="flex flex-col gap-y-4">
              <Link
                to="/login"
                className="w-full text-white bg-blue-500 p-3 rounded-md hover:bg-blue-600 font-medium"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="w-full text-gray-800 bg-gray-200 p-3 rounded-md hover:bg-gray-300 font-medium"
              >
                Register
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
