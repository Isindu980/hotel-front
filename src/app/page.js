"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { login } from "@/services/AuthService";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await login({ username, password });
      
      // Assuming the API returns a token and user data
      if (response.data.token) {
        // Store token in localStorage
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("role", response.data.role );
        localStorage.setItem("tokenTimestamp", Date.now().toString());

        
        // Store user data if needed
        if (response.data.user) {
          localStorage.setItem("user", JSON.stringify(response.data.user));
        }
        
        // Redirect to dashboard
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Login error:", error);
      setError(
        error.response?.data?.message || 
        "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#2C3930] px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-xl sm:text-3xl font-extrabold text-[#DCD7C9] mb-6 text-center drop-shadow-lg">
        Welcome to Hotel Management App
      </h1>
      <div className="w-full max-w-xs sm:max-w-sm md:max-w-sm bg-[#DCD7C9] shadow-2xl rounded-lg p-6 sm:p-8 space-y-6">
        <h2 className="text-xl sm:text-2xl font-bold text-center text-[#3F4F44]">Login</h2>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-[#3F4F44]">Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full mt-1 p-2 border border-[#A27B5C] rounded text-[#2C3930] focus:outline-none focus:ring-2 focus:ring-[#A27B5C]"
              placeholder="Enter your username"
              disabled={loading}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#3F4F44]">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full mt-1 p-2 border border-[#A27B5C] rounded text-[#2C3930] focus:outline-none focus:ring-2 focus:ring-[#A27B5C]"
                placeholder="••••••••"
                disabled={loading}
              />
              <div
                className="absolute top-4 right-3 text-[#A27B5C] cursor-pointer"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </div>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className={`w-full font-semibold py-2 rounded transition duration-300 ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-[#A27B5C] text-white hover:bg-[#3F4F44]"
            }`}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}