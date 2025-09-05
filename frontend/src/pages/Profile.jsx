import { useSelector } from "react-redux";
import { useEffect, useState } from "react";


// Profile component displays the current user's profile information
function Profile() {
  // Get user state from Redux store
  const user = useSelector((state) => state.user);

  // Local state for user details
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [userImage, setUserImage] = useState(null);

  // Extract currentUser from user state
  const userData = user?.currentUser;

  // Update local state when userData changes
  useEffect(() => {
    if (userData) {
      setUserName(userData.userName);
      setEmail(userData.email);
      setUserImage(userData.userImage);
    }
  }, [userData]);

  return (
    // Main container for profile page
    <div className="flex flex-col justify-center items-center min-h-screen bg-gray-300 px-4">
      {userData ? (
        // Profile card
        <div className="bg-cyan-400 rounded-2xl p-6 sm:p-10 w-full max-w-md text-center lg:w-160 lg:h-150">
          {/* User profile image */}
          <img
            src={userImage}
            alt={userName}
            className="w-50 h-50 sm:w-40 sm:h-40 lg:w-80 lg:h-80 rounded-full mx-auto mb-6 border-4 border-gray-200 object-cover"
          />

          {/* User name */}
          <h1 className="text-2xl sm:text-3xl lg:text-3xl font-bold text-gray-800 mb-2 border-1 p-1 rounded-2xl bg-white">
            {userName}
          </h1>

          {/* User email */}
          <p className="text-gray-600 text-base sm:text-lg break-words mb-6 lg:text-2xl border-1 p-2 rounded-2xl bg-white">
            {email}
          </p>

          
        </div>
      ) : (
        // Loading state
        <p className="text-gray-500 text-lg">Loading profile...</p>
      )}
    </div>
  );
}

// Export Profile component
export default Profile;

