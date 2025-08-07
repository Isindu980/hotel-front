'use client';
import React, { useState, useEffect } from "react";
import { Line, Pie, Bar, Doughnut } from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip,
    Legend,
    ArcElement,
    BarElement,
} from "chart.js";
import { getAllCustomers } from "@/services/CustomerService";
import { getAllRooms } from "@/services/RoomService";
import { getAllBookings, getmonthlyBookings } from "@/services/BookingService";
import { getAllPayments } from "@/services/PaymentService";
import { toast, ToastContainer } from 'react-toastify';
import { 
    FaDollarSign, 
    FaBed, 
    FaUsers, 
    FaCalendarCheck, 
    FaChartLine, 
    FaSyncAlt,
    FaEye,
    FaArrowUp,
    FaCrown,
    FaPercentage
} from "react-icons/fa";
import 'react-toastify/dist/ReactToastify.css';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    ArcElement,
    BarElement,
    Tooltip,
    Legend
);

export default function Overview() {
    const [dashboardData, setDashboardData] = useState({
        totalRooms: 0,
        totalBookings: 0,
        totalCustomers: 0,
        availableRooms: 0,
        unavailableRooms: 0,
        totalRevenue: 0
    });
    const [monthlyBookingsData, setMonthlyBookingsData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [role, setRole] = useState("");
    const [refreshing, setRefreshing] = useState(false);
    const [animateStats, setAnimateStats] = useState(false);

    useEffect(() => {
        fetchDashboardData();
        const userRole = localStorage.getItem("role");
        console.log("User role from localStorage:", userRole);
        setRole(userRole || "");
        
        // Trigger animation after component mounts
        setTimeout(() => setAnimateStats(true), 500);
    }, []);

    const fetchDashboardData = async (showToast = true) => {
        try {
            setLoading(!refreshing);
            setError("");
            
            if (showToast) {
                toast.info('Loading dashboard data...', {
                    position: "top-right",
                    autoClose: 2000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                });
            }

            const [customersResponse, roomsResponse, bookingsResponse, monthlyBookingsResponse, paymentsResponse] = await Promise.all([
                getAllCustomers(),
                getAllRooms(),
                getAllBookings(),
                getmonthlyBookings(),
                getAllPayments()
            ]);

            const customers = customersResponse.data || [];
            const rooms = roomsResponse.data || [];
            const bookings = bookingsResponse.data || [];
            const monthlyBookings = monthlyBookingsResponse.data || {};
            const payments = paymentsResponse.data || [];

            const availableRooms = rooms.filter(room => room.available).length;
            const unavailableRooms = rooms.filter(room => !room.available).length;
            const totalRevenue = payments.reduce((total, payment) => total + payment.amount, 0);

            setDashboardData({
                totalRooms: rooms.length,
                totalBookings: bookings.length,
                totalCustomers: customers.length,
                availableRooms,
                unavailableRooms,
                totalRevenue
            });

            const monthlyData = [];
            for (let i = 1; i <= 12; i++) {
                monthlyData.push(monthlyBookings[i] || 0);
            }
            setMonthlyBookingsData(monthlyData);

            if (showToast) {
                toast.success('Dashboard data loaded successfully!', {
                    position: "top-right",
                    autoClose: 3000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    icon: "🎉"
                });
            }

        } catch (error) {
            console.error('Dashboard Error:', error);
            
            let errorMessage = 'Failed to load dashboard data';
            
            if (error.response) {
                const { status, data } = error.response;
                switch (status) {
                    case 401:
                        errorMessage = 'Session expired. Please login again.';
                        break;
                    case 403:
                        errorMessage = 'Access denied. Contact administrator.';
                        break;
                    case 500:
                        errorMessage = 'Server error. Please try again later.';
                        break;
                    default:
                        errorMessage = data?.message || data?.error || `Error: ${status}`;
                }
            } else if (error.request) {
                errorMessage = 'Network error. Check your connection.';
            }

            setError(errorMessage);
            
            toast.error(errorMessage, {
                position: "top-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                icon: "⚠️"
            });

            // Fallback data
            setDashboardData({
                totalRooms: 120,
                totalBookings: 45,
                totalCustomers: 300,
                availableRooms: 85,
                unavailableRooms: 35,
                totalRevenue: 1500000
            });
            setMonthlyBookingsData([30, 45, 60, 80, 100, 130, 90, 75, 85, 95, 110, 120]);

        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        await fetchDashboardData(true);
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-LK', {
            style: 'currency',
            currency: 'LKR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    const lineData = {
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        datasets: [
            {
                label: "Monthly Bookings",
                data: monthlyBookingsData,
                fill: true,
                backgroundColor: "rgba(162, 123, 92, 0.1)",
                borderColor: "#3F4F44",
                tension: 0.4,
                pointRadius: 6,
                pointHoverRadius: 8,
                pointBackgroundColor: "#A27B5C",
                pointBorderColor: "#fff",
                pointBorderWidth: 3,
                pointHoverBackgroundColor: "#8B6A47",
                borderWidth: 3,
            },
        ],
    };

    const pieData = {
        labels: ["Available", "Occupied"],
        datasets: [
            {
                data: [dashboardData.availableRooms, dashboardData.unavailableRooms],
                backgroundColor: ["#A27B5C", "#2C3930"],
                borderColor: ["#fff", "#fff"],
                borderWidth: 3,
                hoverBorderWidth: 4,
                hoverOffset: 10,
            },
        ],
    };

    if (loading) {
        return (
            <div className="px-2 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 space-y-6 sm:space-y-10 pb-16 h-full">
                <ToastContainer theme="colored" />
                <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-[#2C3930] drop-shadow-sm">
                    Dashboard Overview
                </h1>
                <div className="flex items-center justify-center h-48 sm:h-64">
                    <div className="flex items-center space-x-3">
                        <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-b-4 border-[#A27B5C]"></div>
                        <div className="text-base sm:text-xl text-gray-500 font-medium">Loading dashboard data...</div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="px-2 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6 lg:space-y-8 pb-16">
            {/* Toast Container */}
            <ToastContainer
                position="top-right"
                autoClose={4000}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="colored"
                toastStyle={{
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: '500'
                }}
            />

            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
                <div>
                    <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-[#2C3930] drop-shadow-sm">
                        Dashboard Overview
                    </h1>
                    <p className="text-gray-600 mt-2 text-sm sm:text-base lg:text-lg">
                        Welcome back! Here's what's happening at your hotel today.
                    </p>
                </div>
                <button
                    onClick={handleRefresh}
                    disabled={refreshing}
                    className="bg-gradient-to-r from-[#A27B5C] to-[#8B6A47] text-white px-3 py-2 sm:px-4 sm:py-2 lg:px-6 lg:py-3 rounded-md sm:rounded-lg lg:rounded-xl hover:shadow-lg transition-all duration-300 font-medium flex items-center gap-1 sm:gap-2 disabled:opacity-50 transform hover:scale-105 text-sm sm:text-base"
                >
                    <FaSyncAlt className={`w-3 h-3 sm:w-4 sm:h-4 ${refreshing ? 'animate-spin' : ''}`} />
                    <span className="hidden sm:inline">{refreshing ? 'Refreshing...' : 'Refresh Data'}</span>
                    <span className="sm:hidden">Refresh</span>
                </button>
            </div>

            {/* Error Alert */}
            {error && (
                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-l-4 border-yellow-400 text-yellow-800 px-3 py-3 sm:px-6 sm:py-4 rounded-lg lg:rounded-xl shadow-md">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <svg className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <h3 className="text-xs sm:text-sm font-medium">Connection Issue</h3>
                            <div className="mt-1 text-xs sm:text-sm">
                                {error} - Displaying cached data for demonstration
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Stats Cards */}
            <div className={`grid grid-cols-1 sm:grid-cols-2 ${role === "ADMIN" ? "lg:grid-cols-4" : "lg:grid-cols-3"} gap-3 sm:gap-4 lg:gap-6`}>
                {/* Total Rooms Card */}
                <div className={`relative overflow-hidden rounded-lg sm:rounded-xl lg:rounded-2xl p-3 sm:p-4 lg:p-6 shadow-lg sm:shadow-xl bg-gradient-to-br from-[#A27B5C] to-[#8B6A47] text-white transform transition-all duration-700 hover:scale-105 hover:shadow-2xl ${animateStats ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-sm sm:text-base lg:text-lg font-semibold opacity-90">Total Rooms</h2>
                            <p className="text-xl sm:text-2xl lg:text-4xl font-bold mt-1 sm:mt-2 animate-pulse">{dashboardData.totalRooms}</p>
                            <div className="text-xs sm:text-sm mt-1 sm:mt-2 opacity-80">
                                <span className="inline-flex items-center">
                                    <FaEye className="w-2 h-2 sm:w-3 sm:h-3 mr-1" />
                                    Available: {dashboardData.availableRooms}
                                </span>
                                <span className="mx-1 sm:mx-2">|</span>
                                <span>Occupied: {dashboardData.unavailableRooms}</span>
                            </div>
                        </div>
                        <FaBed className="text-2xl sm:text-3xl lg:text-5xl opacity-20" />
                    </div>
                    <div className="absolute -right-2 -bottom-2 sm:-right-4 sm:-bottom-4 bg-white bg-opacity-10 rounded-full w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20"></div>
                </div>

                {/* Total Revenue Card - Only for ADMIN */}
                {role === "ADMIN" && (
                    <div className={`relative overflow-hidden rounded-lg sm:rounded-xl lg:rounded-2xl p-3 sm:p-4 lg:p-6 shadow-lg sm:shadow-xl bg-gradient-to-br from-[#3F4F44] to-[#2C3930] text-white transform transition-all duration-700 hover:scale-105 hover:shadow-2xl ${animateStats ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-sm sm:text-base lg:text-lg font-semibold opacity-90">Total Revenue</h2>
                                <p className="text-lg sm:text-xl lg:text-3xl font-bold mt-1 sm:mt-2">{formatCurrency(dashboardData.totalRevenue)}</p>
                                <div className="text-xs sm:text-sm mt-1 sm:mt-2 opacity-80 flex items-center">
                                    <FaArrowUp className="w-2 h-2 sm:w-3 sm:h-3 mr-1" />
                                    From all payments
                                </div>
                            </div>
                            <FaDollarSign className="text-2xl sm:text-3xl lg:text-5xl opacity-20" />
                        </div>
                        <div className="absolute -right-2 -bottom-2 sm:-right-4 sm:-bottom-4 bg-white bg-opacity-10 rounded-full w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20"></div>
                    </div>
                )}

                {/* Total Customers Card */}
                <div className={`relative overflow-hidden rounded-lg sm:rounded-xl lg:rounded-2xl p-3 sm:p-4 lg:p-6 shadow-lg sm:shadow-xl bg-gradient-to-br from-[#2C3930] to-[#1a221c] text-[#DCD7C9] transform transition-all duration-700 hover:scale-105 hover:shadow-2xl ${animateStats ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-sm sm:text-base lg:text-lg font-semibold opacity-90">Total Customers</h2>
                            <p className="text-xl sm:text-2xl lg:text-4xl font-bold mt-1 sm:mt-2 text-white">{dashboardData.totalCustomers}</p>
                            <div className="text-xs sm:text-sm mt-1 sm:mt-2 opacity-80 flex items-center">
                                <FaCrown className="w-2 h-2 sm:w-3 sm:h-3 mr-1" />
                                Registered guests
                            </div>
                        </div>
                        <FaUsers className="text-2xl sm:text-3xl lg:text-5xl opacity-20" />
                    </div>
                    <div className="absolute -right-2 -bottom-2 sm:-right-4 sm:-bottom-4 bg-white bg-opacity-10 rounded-full w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20"></div>
                </div>

                {/* Total Bookings Card */}
                <div className={`relative overflow-hidden rounded-lg sm:rounded-xl lg:rounded-2xl p-3 sm:p-4 lg:p-6 shadow-lg sm:shadow-xl bg-gradient-to-br from-purple-500 to-purple-600 text-white transform transition-all duration-700 hover:scale-105 hover:shadow-2xl ${animateStats ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-sm sm:text-base lg:text-lg font-semibold opacity-90">Total Bookings</h2>
                            <p className="text-xl sm:text-2xl lg:text-4xl font-bold mt-1 sm:mt-2">{dashboardData.totalBookings}</p>
                            <div className="text-xs sm:text-sm mt-1 sm:mt-2 opacity-80 flex items-center">
                                <FaChartLine className="w-2 h-2 sm:w-3 sm:h-3 mr-1" />
                                All time bookings
                            </div>
                        </div>
                        <FaCalendarCheck className="text-2xl sm:text-3xl lg:text-5xl opacity-20" />
                    </div>
                    <div className="absolute -right-2 -bottom-2 sm:-right-4 sm:-bottom-4 bg-white bg-opacity-10 rounded-full w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20"></div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                {/* Monthly Bookings Line Chart */}
                <div className="lg:col-span-2 relative bg-gradient-to-br from-white to-gray-50 rounded-lg sm:rounded-xl lg:rounded-2xl shadow-lg sm:shadow-xl p-3 sm:p-4 lg:p-6 h-[300px] sm:h-[400px] lg:h-[480px] overflow-hidden border border-gray-100">
                    <div className="absolute -top-1 left-3 sm:left-6 bg-gradient-to-r from-[#A27B5C] to-[#8B6A47] text-white text-xs sm:text-sm px-2 py-1 sm:px-4 sm:py-2 rounded-b-lg sm:rounded-b-xl shadow-lg">
                        <FaChartLine className="inline w-2 h-2 sm:w-3 sm:h-3 mr-1 sm:mr-2" />
                        Booking Trends
                    </div>
                    <h3 className="text-base sm:text-xl lg:text-2xl font-bold text-[#2C3930] mb-3 sm:mb-4 lg:mb-6 mt-6 sm:mt-8">
                        Monthly Bookings Analytics
                    </h3>
                    <div className="h-[200px] sm:h-[280px] lg:h-[320px] animate-fade-in">
                        <Line 
                            data={lineData} 
                            options={{ 
                                responsive: true, 
                                maintainAspectRatio: false,
                                plugins: {
                                    legend: {
                                        display: false
                                    }
                                },
                                scales: {
                                    y: {
                                        beginAtZero: true,
                                        grid: {
                                            color: 'rgba(0,0,0,0.1)'
                                        },
                                        ticks: {
                                            font: {
                                                size: window.innerWidth < 640 ? 10 : 12
                                            }
                                        }
                                    },
                                    x: {
                                        grid: {
                                            display: false
                                        },
                                        ticks: {
                                            font: {
                                                size: window.innerWidth < 640 ? 10 : 12
                                            }
                                        }
                                    }
                                }
                            }} 
                        />
                    </div>
                </div>

                {/* Room Distribution Pie Chart */}
                <div className="relative bg-white rounded-lg sm:rounded-xl lg:rounded-2xl shadow-lg sm:shadow-xl p-3 sm:p-4 lg:p-6 h-[300px] sm:h-[400px] lg:h-[480px] border border-gray-100 flex flex-col">
                    <div className="absolute -top-1 left-3 sm:left-6 bg-gradient-to-r from-[#3F4F44] to-[#2C3930] text-white text-xs sm:text-sm px-2 py-1 sm:px-4 sm:py-2 rounded-b-lg sm:rounded-b-xl shadow-lg">
                        <FaPercentage className="inline w-2 h-2 sm:w-3 sm:h-3 mr-1 sm:mr-2" />
                        Room Status
                    </div>
                    <h3 className="text-base sm:text-xl lg:text-2xl font-bold text-[#2C3930] mb-2 sm:mb-4 mt-6 sm:mt-8">Room Distribution</h3>
                    <div className="mb-2 sm:mb-4 text-center">
                        <div className="text-xs sm:text-sm text-gray-600 space-y-1">
                            <div className="flex items-center justify-center space-x-2 sm:space-x-4">
                                <span className="flex items-center">
                                    <div className="w-2 h-2 sm:w-3 sm:h-3 bg-[#A27B5C] rounded-full mr-1 sm:mr-2"></div>
                                    Available: <strong className="ml-1 text-[#A27B5C]">{dashboardData.availableRooms}</strong>
                                </span>
                                <span className="flex items-center">
                                    <div className="w-2 h-2 sm:w-3 sm:h-3 bg-[#2C3930] rounded-full mr-1 sm:mr-2"></div>
                                    Occupied: <strong className="ml-1 text-[#2C3930]">{dashboardData.unavailableRooms}</strong>
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="flex-1 flex items-center justify-center">
                        <div className="h-[160px] w-[160px] sm:h-[220px] sm:w-[220px] lg:h-[280px] lg:w-[280px] animate-fade-in">
                            <Doughnut 
                                data={pieData} 
                                options={{ 
                                    responsive: true, 
                                    maintainAspectRatio: true,
                                    plugins: {
                                        legend: {
                                            display: false
                                        }
                                    }
                                }} 
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Stats Section */}
            <div className="bg-gradient-to-r from-white to-gray-50 rounded-lg sm:rounded-xl lg:rounded-2xl shadow-lg sm:shadow-xl p-3 sm:p-4 lg:p-6 border border-gray-100">
                <h3 className="text-base sm:text-xl lg:text-2xl font-bold text-[#2C3930] mb-3 sm:mb-4 lg:mb-6 flex items-center">
                    <FaChartLine className="mr-2 sm:mr-3 text-[#A27B5C] text-sm sm:text-base lg:text-xl" />
                    Performance Metrics
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-6">
                    <div className="text-center p-2 sm:p-3 lg:p-4 bg-white rounded-lg sm:rounded-xl shadow-md border-l-4 border-[#A27B5C] hover:shadow-lg transition-shadow">
                        <div className="text-lg sm:text-2xl lg:text-3xl font-bold text-[#A27B5C] mb-1 sm:mb-2">
                            {dashboardData.totalRooms > 0 ? ((dashboardData.unavailableRooms / dashboardData.totalRooms) * 100).toFixed(1) : 0}%
                        </div>
                        <div className="text-xs sm:text-sm text-gray-600 font-medium">Occupancy Rate</div>
                    </div>
                    <div className="text-center p-2 sm:p-3 lg:p-4 bg-white rounded-lg sm:rounded-xl shadow-md border-l-4 border-[#3F4F44] hover:shadow-lg transition-shadow">
                        <div className="text-lg sm:text-2xl lg:text-3xl font-bold text-[#3F4F44] mb-1 sm:mb-2">
                            {monthlyBookingsData.length > 0 ? Math.round(monthlyBookingsData.reduce((a, b) => a + b, 0) / monthlyBookingsData.length) : 0}
                        </div>
                        <div className="text-xs sm:text-sm text-gray-600 font-medium">Avg Monthly Bookings</div>
                    </div>
                    <div className="text-center p-2 sm:p-3 lg:p-4 bg-white rounded-lg sm:rounded-xl shadow-md border-l-4 border-[#2C3930] hover:shadow-lg transition-shadow">
                        <div className="text-lg sm:text-2xl lg:text-3xl font-bold text-[#2C3930] mb-1 sm:mb-2">{dashboardData.availableRooms}</div>
                        <div className="text-xs sm:text-sm text-gray-600 font-medium">Available Now</div>
                    </div>
                    <div className="text-center p-2 sm:p-3 lg:p-4 bg-white rounded-lg sm:rounded-xl shadow-md border-l-4 border-red-500 hover:shadow-lg transition-shadow">
                        <div className="text-lg sm:text-2xl lg:text-3xl font-bold text-red-500 mb-1 sm:mb-2">
                            {monthlyBookingsData.length > 0 ? Math.max(...monthlyBookingsData) : 0}
                        </div>
                        <div className="text-xs sm:text-sm text-gray-600 font-medium">Peak Month</div>
                    </div>
                    <div className="text-center p-2 sm:p-3 lg:p-4 bg-white rounded-lg sm:rounded-xl shadow-md border-l-4 border-purple-500 hover:shadow-lg transition-shadow col-span-2 sm:col-span-1">
                        <div className="text-lg sm:text-2xl lg:text-3xl font-bold text-purple-600 mb-1 sm:mb-2">
                            {role === "ADMIN" ? formatCurrency(dashboardData.totalRevenue / (dashboardData.totalBookings || 1)).replace('LKR', '') : dashboardData.totalBookings}
                        </div>
                        <div className="text-xs sm:text-sm text-gray-600 font-medium">
                            {role === "ADMIN" ? "Avg Revenue/Booking" : "Total Bookings"}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}