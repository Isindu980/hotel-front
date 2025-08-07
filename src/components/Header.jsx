"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  FiMenu, 
  FiX, 
  FiLogOut,
  FiHome,
  FiCalendar,
  FiCreditCard
} from "react-icons/fi";
import { FaCrown } from "react-icons/fa";

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [role, setRole] = useState("");
  const [user, setUser] = useState("");
  const mobileMenuRef = useRef();
  const router = useRouter();

  // Check if token is expired
  const isTokenExpired = () => {
    const tokenTimestamp = localStorage.getItem("tokenTimestamp");
    if (!tokenTimestamp) return true;
    
    const oneHour = 60 * 60 * 1000; // 1 hour in milliseconds
    const currentTime = Date.now();
    const tokenTime = parseInt(tokenTimestamp);
    
    return (currentTime - tokenTime) > oneHour;
  };

  // Auto logout when token expires
  const handleTokenExpiration = () => {
    if (isTokenExpired()) {
      localStorage.clear();
      router.push("/");
    }
  };

  useEffect(() => {
    // Check token expiration on component mount
    handleTokenExpiration();
    
    // Get user data from localStorage
    const storedRole = localStorage.getItem("role");
    const storedUser = localStorage.getItem("user");
    setRole(storedRole || "");
    setUser(storedUser || "User");

    // Set up interval to check token expiration every minute
    const tokenCheckInterval = setInterval(() => {
      handleTokenExpiration();
    }, 60000); // Check every minute

    // Cleanup interval on unmount
    return () => {
      clearInterval(tokenCheckInterval);
    };
  }, [router]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleLogout = () => {
    localStorage.clear();
    setIsOpen(false);
    router.push("/");
  };

  const navigationItems = [
    { name: "Dashboard", href: "/dashboard", icon: FiHome },
    { name: "Bookings", href: "/dashboard/bookingsandres", icon: FiCalendar },
    { name: "Payments", href: "/dashboard/payments", icon: FiCreditCard },
  ];

  const handleNavigation = (href) => {
    // Check token before navigation
    if (isTokenExpired()) {
      handleTokenExpiration();
      return;
    }
    
    router.push(href);
    setIsOpen(false);
  };

  return (
    <header className="bg-gradient-to-r from-[#2C3930] via-[#2C3930] to-[#1a221c] text-[#DCD7C9] shadow-2xl relative z-50 border-b border-[#3F4F44]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo Section */}
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-[#A27B5C] to-[#8B6A47] rounded-lg flex items-center justify-center shadow-lg">
              <FaCrown className="text-white text-sm" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-wide text-white">
                Hotel Management
              </h1>
              <p className="text-xs text-[#A27B5C] font-medium hidden sm:block">
                Dashboard System
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-6">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.name}
                  onClick={() => handleNavigation(item.href)}
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium hover:bg-[#3F4F44] hover:text-white transition-all duration-300 group"
                >
                  <Icon className="w-4 h-4 text-[#A27B5C] group-hover:text-white transition-colors duration-300" />
                  <span className="hover:text-[#A27B5C] transition-colors duration-300">
                    {item.name}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right Section */}
          <div className="flex items-center space-x-4">
            {/* User Info - Desktop */}
            <div className="hidden md:flex items-center space-x-3 px-3 py-2 rounded-lg bg-[#3F4F44] bg-opacity-50">
              <div className="w-8 h-8 bg-gradient-to-br from-[#A27B5C] to-[#8B6A47] rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">
                  {role === "ADMIN" ? "A" : "S"}
                </span>
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-white">
                  {user.charAt(0).toUpperCase() + user.slice(1)}
                </p>
                <p className="text-xs text-[#A27B5C]">
                  {role === "ADMIN" ? "Administrator" : "Staff Member"}
                </p>
              </div>
            </div>

            {/* Logout Button - Desktop */}
            <button
              onClick={handleLogout}
              className="hidden md:flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium bg-red-500 bg-opacity-20 text-red-400 hover:bg-red-500 hover:text-white transition-all duration-300"
            >
              <FiLogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden p-2 text-[#DCD7C9] hover:text-white hover:bg-[#3F4F44] rounded-lg transition-all duration-300"
              aria-label="Toggle menu"
            >
              {isOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Enhanced Mobile Menu */}
      <div
        ref={mobileMenuRef}
        className={`lg:hidden fixed top-16 left-0 right-0 bg-gradient-to-b from-[#2C3930] to-[#1a221c] border-b border-[#3F4F44] shadow-2xl transition-all duration-300 ease-in-out transform ${
          isOpen ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0 pointer-events-none"
        }`}
      >
        {/* Mobile User Info */}
        <div className="px-6 py-4 border-b border-[#3F4F44] ">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#A27B5C] to-[#8B6A47] rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">
                {role === "ADMIN" ? "A" : "S"}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-white">{user}</p>
              <p className="text-xs text-[#A27B5C]">
                {role === "ADMIN" ? "Administrator" : "Staff Member"}
              </p>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <nav className="px-6 py-4 space-y-2 ">
          {navigationItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                onClick={() => handleNavigation(item.href)}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium hover:bg-[#3F4F44] hover:text-white transition-all duration-300 text-left group"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#3F4F44] group-hover:bg-[#A27B5C] transition-colors duration-300">
                  <Icon className="w-4 h-4 text-[#A27B5C] group-hover:text-white" />
                </div>
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        {/* Mobile Logout */}
        <div className="px-6 py-4 border-t border-[#3F4F44]">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium hover:bg-red-500 hover:text-white transition-all duration-300 text-left group text-red-400"
          >
            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-500 bg-opacity-20 group-hover:bg-red-500 transition-colors duration-300">
              <FiLogOut className="w-4 h-4 text-red-400 group-hover:text-white" />
            </div>
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}