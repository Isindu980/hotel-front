'use client';
import React, { useState, useEffect } from "react";
import { getAllPayments, deletePayment } from "@/services/PaymentService";
import { toast, ToastContainer } from 'react-toastify';
import Swal from 'sweetalert2';
import { 
  FaTrash, 
  FaCreditCard, 
  FaCalendarAlt, 
  FaUser, 
  FaDollarSign, 
  FaSync,
  FaFilter,
  FaSearch,
  FaEye,
  FaChartLine,
  FaDownload,
  FaBars
} from "react-icons/fa";
import 'react-toastify/dist/ReactToastify.css';

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [paymentsPerPage] = useState(8);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [amountFilter, setAmountFilter] = useState("all");
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    fetchPayments();
    // Get user role from localStorage
    const role = localStorage.getItem('role');
    setUserRole(role);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, dateFilter, amountFilter]);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError("");
      
      const response = await getAllPayments();
      setPayments(response.data || []);
      toast.success('Payments loaded successfully!');
    } catch (error) {
      console.error('Error fetching payments:', error);
      
      let errorMessage = 'Failed to load payments';
      
      if (error.response) {
        const { status, data } = error.response;
        
        switch (status) {
          case 401:
            errorMessage = 'Session expired. Please login again.';
            break;
          case 403:
            errorMessage = 'Access denied. Contact administrator.';
            break;
          case 404:
            errorMessage = 'Payment service not available.';
            break;
          case 500:
            errorMessage = 'Server error. Please try again later.';
            break;
          default:
            errorMessage = data?.message || data?.error || `Error: ${status}`;
        }
      } else if (error.request) {
        errorMessage = 'Network error. Check your connection.';
      } else {
        errorMessage = error.message || 'An unexpected error occurred';
      }
      
      toast.error(errorMessage);
      setError(errorMessage);
      
      // Enhanced fallback data for demo
      setPayments([
        {
          id: 1,
          bookingId: 8,
          customerId: 3,
          amount: 40000.0,
          paymentDate: "2025-07-02T01:26:58.154466"
        },
        {
          id: 2,
          bookingId: 12,
          customerId: 7,
          amount: 25000.0,
          paymentDate: "2025-07-01T14:30:45.123456"
        },
        {
          id: 3,
          bookingId: 15,
          customerId: 12,
          amount: 75000.0,
          paymentDate: "2025-06-30T09:15:22.987654"
        },
        {
          id: 4,
          bookingId: 20,
          customerId: 8,
          amount: 15000.0,
          paymentDate: "2025-06-29T15:45:30.123456"
        },
        {
          id: 5,
          bookingId: 25,
          customerId: 15,
          amount: 60000.0,
          paymentDate: "2025-06-28T10:20:15.987654"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePayment = async (payment) => {
    const result = await Swal.fire({
      title: 'Delete Payment?',
      html: `
        <div class="text-left">
          <p class="mb-2">Are you sure you want to delete this payment record?</p>
          <div class="bg-gray-100 p-3 rounded-lg">
            <p><strong>Payment ID:</strong> #${payment.id}</p>
            <p><strong>Booking ID:</strong> ${payment.bookingId || 'N/A'}</p>
            <p><strong>Customer ID:</strong> ${payment.customerId || 'N/A'}</p>
            <p><strong>Amount:</strong> LKR ${payment.amount.toLocaleString()}</p>
            <p><strong>Date:</strong> ${formatDate(payment.paymentDate)}</p>
          </div>
          <p class="mt-2 text-red-600 text-sm">This action cannot be undone!</p>
        </div>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel',
      customClass: {
        popup: 'rounded-xl',
        title: 'text-xl font-bold text-gray-800',
        htmlContainer: 'text-gray-600',
        confirmButton: 'px-6 py-2 rounded-lg font-medium',
        cancelButton: 'px-6 py-2 rounded-lg font-medium'
      },
      buttonsStyling: false
    });

    if (result.isConfirmed) {
      try {
        Swal.fire({
          title: 'Deleting...',
          text: 'Please wait while we delete the payment record.',
          allowOutsideClick: false,
          allowEscapeKey: false,
          showConfirmButton: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        await deletePayment(payment.id);
        await fetchPayments();
        
        Swal.fire({
          title: 'Deleted!',
          text: `Payment record #${payment.id} has been deleted successfully.`,
          icon: 'success',
          confirmButtonColor: '#A27B5C',
          customClass: {
            popup: 'rounded-xl',
            title: 'text-xl font-bold text-gray-800',
            confirmButton: 'px-6 py-2 rounded-lg font-medium'
          },
          buttonsStyling: false
        });
        
        toast.success('Payment deleted successfully!');
      } catch (error) {
        console.error('Error deleting payment:', error);
        
        let errorMessage = 'Failed to delete payment';
        
        if (error.response) {
          const { status, data } = error.response;
          
          switch (status) {
            case 401:
              errorMessage = 'Session expired. Please login again.';
              break;
            case 403:
              errorMessage = 'Access denied. Contact administrator.';
              break;
            case 404:
              errorMessage = 'Payment record not found.';
              break;
            case 409:
              errorMessage = 'Cannot delete payment. It may be referenced by other records.';
              break;
            case 500:
              errorMessage = 'Server error. Please try again later.';
              break;
            default:
              errorMessage = data?.message || data?.error || `Error: ${status}`;
          }
        } else if (error.request) {
          errorMessage = 'Network error. Check your connection.';
        } else {
          errorMessage = error.message || 'An unexpected error occurred';
        }
        
        Swal.fire({
          title: 'Delete Failed!',
          text: errorMessage,
          icon: 'error',
          confirmButtonColor: '#A27B5C',
          customClass: {
            popup: 'rounded-xl',
            title: 'text-xl font-bold text-gray-800',
            confirmButton: 'px-6 py-2 rounded-lg font-medium'
          },
          buttonsStyling: false
        });
        
        toast.error(errorMessage);
      }
    }
  };

  // Enhanced filtering logic
  const filteredPayments = payments.filter(payment => {
    const matchesSearch = 
      payment.id.toString().includes(searchTerm) ||
      (payment.bookingId && payment.bookingId.toString().includes(searchTerm)) ||
      (payment.customerId && payment.customerId.toString().includes(searchTerm)) ||
      payment.amount.toString().includes(searchTerm);

    let matchesDate = true;
    if (dateFilter !== "all") {
      const paymentDate = new Date(payment.paymentDate);
      const now = new Date();
      
      switch (dateFilter) {
        case "today":
          matchesDate = paymentDate.toDateString() === now.toDateString();
          break;
        case "week":
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          matchesDate = paymentDate >= weekAgo;
          break;
        case "month":
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          matchesDate = paymentDate >= monthAgo;
          break;
      }
    }

    let matchesAmount = true;
    if (amountFilter !== "all") {
      switch (amountFilter) {
        case "low":
          matchesAmount = payment.amount < 20000;
          break;
        case "medium":
          matchesAmount = payment.amount >= 20000 && payment.amount < 50000;
          break;
        case "high":
          matchesAmount = payment.amount >= 50000;
          break;
      }
    }

    return matchesSearch && matchesDate && matchesAmount;
  });

  // Pagination logic
  const indexOfLastPayment = currentPage * paymentsPerPage;
  const indexOfFirstPayment = indexOfLastPayment - paymentsPerPage;
  const currentPayments = filteredPayments.slice(indexOfFirstPayment, indexOfLastPayment);
  const totalPages = Math.ceil(filteredPayments.length / paymentsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString(undefined, { 
      dateStyle: 'medium', 
      timeStyle: 'short' 
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const PaymentCard = ({ payment }) => (
    <div className="bg-white rounded-lg sm:rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition duration-300 relative group">
      <div className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3 sm:gap-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#A27B5C] rounded-full flex items-center justify-center flex-shrink-0">
              <FaCreditCard className="text-white text-lg sm:text-xl" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-base sm:text-lg font-semibold text-[#2C3930] truncate">
                Payment #{payment.id}
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 truncate">
                {formatDate(payment.paymentDate)}
              </p>
            </div>
          </div>
          <span className="px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 whitespace-nowrap self-start sm:self-auto">
            Completed
          </span>
        </div>
        
        <div className="space-y-2 text-xs sm:text-sm text-[#2C3930]">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
            <span className="font-medium">Amount:</span> 
            <span className="text-base sm:text-lg font-bold text-green-600 break-all">
              {formatCurrency(payment.amount)}
            </span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
            <span className="font-medium">Booking ID:</span> 
            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium inline-block w-fit">
              {payment.bookingId || 'N/A'}
            </span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
            <span className="font-medium">Customer ID:</span> 
            <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-xs font-medium inline-block w-fit">
              {payment.customerId || 'N/A'}
            </span>
          </div>
        </div>

        <div className="flex space-x-2 mt-4">
          <button
            onClick={() => handleDeletePayment(payment)}
            className="flex-1 bg-red-500 text-white px-3 py-2 rounded-md hover:bg-red-600 transition duration-200 font-medium text-xs sm:text-sm flex items-center justify-center gap-2"
          >
            <FaTrash className="w-3 h-3" />
            <span className="hidden sm:inline">Delete</span>
            <span className="sm:hidden">Del</span>
          </button>
        </div>
      </div>
    </div>
  );

  const Pagination = () => {
    const pageNumbers = [];
    for (let i = 1; i <= totalPages; i++) {
      pageNumbers.push(i);
    }

    // Show fewer page numbers on mobile
    const displayPageNumbers = pageNumbers.length > 5 && window.innerWidth < 640 
      ? [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages].filter((page, index, arr) => 
          page === 1 || page === totalPages || (typeof page === 'number' && Math.abs(page - currentPage) <= 1) || page === '...'
        )
      : pageNumbers;

    return (
      <div className="flex justify-center items-center space-x-1 sm:space-x-2 mt-6">
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={`px-2 py-1 sm:px-3 sm:py-2 rounded-md text-xs sm:text-sm font-medium transition ${
            currentPage === 1
              ? "bg-gray-200 text-gray-400 cursor-not-allowed"
              : "bg-[#DCD7C9] text-[#2C3930] hover:bg-[#A27B5C] hover:text-white"
          }`}
        >
          <span className="hidden sm:inline">Previous</span>
          <span className="sm:hidden">Prev</span>
        </button>

        <div className="flex space-x-1 sm:space-x-2 max-w-xs overflow-x-auto">
          {pageNumbers.slice(0, 5).map(number => (
            <button
              key={number}
              onClick={() => handlePageChange(number)}
              className={`px-2 py-1 sm:px-3 sm:py-2 rounded-md text-xs sm:text-sm font-medium transition flex-shrink-0 ${
                currentPage === number
                  ? "bg-[#A27B5C] text-white"
                  : "bg-[#DCD7C9] text-[#2C3930] hover:bg-[#A27B5C] hover:text-white"
              }`}
            >
              {number}
            </button>
          ))}
        </div>

        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`px-2 py-1 sm:px-3 sm:py-2 rounded-md text-xs sm:text-sm font-medium transition ${
            currentPage === totalPages
              ? "bg-gray-200 text-gray-400 cursor-not-allowed"
              : "bg-[#DCD7C9] text-[#2C3930] hover:bg-[#A27B5C] hover:text-white"
          }`}
        >
          <span className="hidden sm:inline">Next</span>
          <span className="sm:hidden">Next</span>
        </button>
      </div>
    );
  };

  return (
    <div className="px-2 sm:px-4 md:px-6 lg:px-8 space-y-4 sm:space-y-6">
      {/* Toast Container */}
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
        <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-[#2C3930]">
          Payment Management
        </h1>
        <button
          onClick={fetchPayments}
          disabled={loading}
          className="bg-[#A27B5C] text-white px-3 py-2 sm:px-4 sm:py-2 rounded-md hover:bg-[#8B6A47] transition duration-200 font-medium flex items-center gap-2 text-sm sm:text-base"
        >
          <FaSync className={`w-3 h-3 sm:w-4 sm:h-4 ${loading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
          <span className="sm:hidden">Refresh</span>
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-3 py-2 sm:px-4 sm:py-3 rounded mb-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-xs sm:text-sm font-medium text-yellow-800">Warning</h3>
              <div className="mt-1 sm:mt-2 text-xs sm:text-sm text-yellow-700">
                {error} - Showing fallback data
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards - Only show for ADMIN */}
      {userRole === 'ADMIN' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-[#A27B5C] text-white rounded-lg sm:rounded-xl p-4 sm:p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm sm:text-base lg:text-lg font-semibold">Total Payments</p>
                <p className="text-xl sm:text-2xl lg:text-3xl font-bold">{payments.length}</p>
              </div>
              <FaCreditCard className="text-2xl sm:text-3xl lg:text-4xl opacity-70" />
            </div>
          </div>
          <div className="bg-[#3F4F44] text-white rounded-lg sm:rounded-xl p-4 sm:p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm sm:text-base lg:text-lg font-semibold">Total Revenue</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold break-all">
                  {formatCurrency(payments.reduce((total, payment) => total + payment.amount, 0))}
                </p>
              </div>
              <FaDollarSign className="text-2xl sm:text-3xl lg:text-4xl opacity-70" />
            </div>
          </div>
          <div className="bg-[#2C3930] text-[#DCD7C9] rounded-lg sm:rounded-xl p-4 sm:p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm sm:text-base lg:text-lg font-semibold">Average Payment</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold break-all">
                  {formatCurrency(payments.reduce((total, payment) => total + payment.amount, 0) / payments.length)}
                </p>
              </div>
              <FaChartLine className="text-2xl sm:text-3xl lg:text-4xl opacity-70" />
            </div>
          </div>
          <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg sm:rounded-xl p-4 sm:p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm sm:text-base lg:text-lg font-semibold">Filtered Results</p>
                <p className="text-xl sm:text-2xl lg:text-3xl font-bold">{filteredPayments.length}</p>
              </div>
              <FaUser className="text-2xl sm:text-3xl lg:text-4xl opacity-70" />
            </div>
          </div>
        </div>
      )}

      {/* Search and Filter */}
      <div className="flex flex-col lg:flex-row gap-3 sm:gap-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search by Payment ID, Booking ID, Customer ID, or Amount..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-2 sm:p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm sm:text-base"
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 lg:w-auto">
          <div className="sm:w-44 lg:w-48">
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full p-2 sm:p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm sm:text-base"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
            </select>
          </div>
          <div className="sm:w-44 lg:w-48">
            <select
              value={amountFilter}
              onChange={(e) => setAmountFilter(e.target.value)}
              className="w-full p-2 sm:p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm sm:text-base"
            >
              <option value="all">All Amounts</option>
              <option value="low">Under LKR 20,000</option>
              <option value="medium">LKR 20,000 - 50,000</option>
              <option value="high">Above LKR 50,000</option>
            </select>
          </div>
        </div>
      </div>

      {/* Pagination info */}
      {filteredPayments.length > 0 && (
        <div className="text-xs sm:text-sm text-gray-600">
          Showing {indexOfFirstPayment + 1} to {Math.min(indexOfLastPayment, filteredPayments.length)} of {filteredPayments.length} payments
          <span className="hidden sm:inline"> (Page {currentPage} of {totalPages})</span>
        </div>
      )}

      {/* Payment Cards */}
      {loading ? (
        <div className="flex items-center justify-center h-48 sm:h-64">
          <div className="text-base sm:text-lg text-gray-500">Loading payments...</div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {currentPayments.map(payment => (
              <PaymentCard key={payment.id} payment={payment} />
            ))}
          </div>

          {/* Pagination */}
          {filteredPayments.length > paymentsPerPage && (
            <Pagination />
          )}

          {/* No Results */}
          {filteredPayments.length === 0 && (
            <div className="text-center py-8 sm:py-12">
              <p className="text-gray-500 text-base sm:text-lg">
                {searchTerm || dateFilter !== "all" || amountFilter !== "all" 
                  ? "No payments found matching your filters." 
                  : "No payments found."
                }
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}