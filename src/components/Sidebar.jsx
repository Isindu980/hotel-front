"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  FaHome,
  FaBed,
  FaUsers,
  FaCreditCard,
  FaUserTie,
  FaBars,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaCrown,
  FaCalendarAlt
} from "react-icons/fa";

const baseItems = [
  { name: "Overview", href: "/dashboard", icon: FaHome },
  { name: "Rooms", href: "/dashboard/rooms", icon: FaBed },
  { name: "Customers", href: "/dashboard/customers", icon: FaUsers },
  { name: "Payments", href: "/dashboard/payments", icon: FaCreditCard },
  {name: "Bookings", href: "/dashboard/bookingsandres", icon: FaCalendarAlt },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [role, setRole] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    setRole(storedRole || "");
  }, []);

  const items = role === "ADMIN"
    ? [...baseItems, { name: "Employees", href: "/dashboard/employees", icon: FaUserTie },
        { name: "Admins", href: "/dashboard/Admins", icon: FaCrown }

    ]
    
    : baseItems;

  const toggleSidebar = () => setIsOpen(!isOpen);
  const toggleCollapse = () => setIsCollapsed(!isCollapsed);

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={toggleSidebar}
        className="lg:hidden fixed bottom-8 left-2 z-50 bg-[#2C3930] text-[#DCD7C9] p-3 rounded-xl shadow-lg hover:bg-[#3F4F44] transition-all duration-300"
      >
        {isOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
      </button>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          ${isCollapsed ? 'w-20' : 'w-72' } 
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          fixed lg:static top-0 left-0 h-screen 
          bg-gradient-to-b from-[#2C3930] via-[#2C3930] to-[#1a221c]
          text-[#DCD7C9] flex-shrink-0 z-50
          transition-all duration-400 ease-in-out
          shadow-2xl lg:shadow-none
          flex flex-col
        `}
      >
        {/* Header */}
        <div className="relative p-6 border-b border-[#3F4F44] flex-shrink-0">
          <div className="flex items-center justify-between">
            {!isCollapsed && (
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-[#A27B5C] to-[#8B6A47] rounded-xl flex items-center justify-center shadow-lg">
                  <FaCrown className="text-white text-lg" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Hotel Manager</h2>
                  <p className="text-xs text-[#A27B5C] font-medium">
                    {role === "ADMIN" ? "Administrator" : "Staff Member"}
                  </p>
                </div>
              </div>
            )}
            
            {/* Collapse Button - Desktop Only */}
            <button
              onClick={toggleCollapse}
              className="hidden lg:block p-2 rounded-lg hover:bg-[#3F4F44] transition-colors duration-200"
            >
              {isCollapsed ? (
                <FaChevronRight className="text-sm text-[#A27B5C]" />
              ) : (
                <FaChevronLeft className="text-sm text-[#A27B5C]" />
              )}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className={`
          flex flex-col gap-2 p-4 flex-1 min-h-0
          ${isCollapsed ? 'overflow-visible' : 'overflow-y-auto'}
        `}>
          {items.map((item, index) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)} 
                className={`
                  group relative flex items-center rounded-xl
                  transition-all duration-300 ease-in-out flex-shrink-0
                  ${isCollapsed ? 'gap-0 py-3 px-3 justify-center' : 'gap-4 py-3 px-4'}
                  ${isActive
                    ? "bg-gradient-to-r from-[#A27B5C] to-[#8B6A47] text-white shadow-lg transform scale-105"
                    : "hover:bg-[#3F4F44] hover:text-white hover:transform hover:scale-105"
                  }
                `}
                style={{
                  animationDelay: `${index * 0.1}s`,
                }}
              >
                {/* Icon */}
                <div className={`
                  flex items-center justify-center w-8 h-8 rounded-lg flex-shrink-0
                  ${isActive 
                    ? "bg-white bg-opacity-20 text-[#A27B5C]" 
                    : "text-[#A27B5C] group-hover:text-white"
                  }
                  transition-all duration-300
                `}>
                  <Icon size={18} />
                </div>

                {/* Text */}
                {!isCollapsed && (
                  <span className="font-medium text-lg flex-1 min-w-0">
                    {item.name}
                  </span>
                )}

                {/* Active Indicator */}
                {isActive && !isCollapsed && (
                  <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-1 h-8 bg-white rounded-l-full" />
                )}

                {/* Tooltip for collapsed state */}
                {isCollapsed && (
                  <div className="absolute left-full ml-2 px-3 py-2 bg-[#1a221c] text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap z-50 shadow-xl pointer-events-none">
                    {item.name}
                    <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1 w-0 h-0 border-t-4 border-b-4 border-r-4 border-transparent border-r-[#1a221c]" />
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-[#3F4F44] flex-shrink-0">
          {!isCollapsed ? (
            <div className="bg-gradient-to-r from-[#3F4F44] to-[#2C3930] p-4 rounded-xl">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-[#A27B5C] to-[#8B6A47] rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-sm">
                    {role === "ADMIN" ? "A" : "S"}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-white font-medium text-sm">Welcome back!</p>
                  <p className="text-[#A27B5C] text-xs">
                    {role === "ADMIN" ? "Admin Panel" : "Staff Dashboard"}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <div className="w-10 h-10 bg-gradient-to-br from-[#A27B5C] to-[#8B6A47] rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">
                  {role === "ADMIN" ? "A" : "S"}
                </span>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}