'use client';

import React, { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Swal from 'sweetalert2';
import { FaCalendarAlt, FaUser, FaBed, FaMoneyBillWave, FaEye, FaCheckCircle, FaTimesCircle, FaCreditCard, FaFilter, FaSearch, FaSpinner, FaChevronLeft, FaChevronRight, FaMoneyBill } from 'react-icons/fa';
import { getAllBookings, updateBookingStatus, deleteBooking } from '@/services/BookingService';
import { getAllReservations, confirmorCancelReservation } from '@/services/ReservationService';
import { makePayment } from '@/services/PaymentService';

export default function BookingsAndReservationsPage() {
    const [activeTab, setActiveTab] = useState('bookings');
    const [bookings, setBookings] = useState([]);
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [selectedReservation, setSelectedReservation] = useState(null);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [userRole, setUserRole] = useState('');

    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(8);

    // Fetch data on component mount
    useEffect(() => {
        fetchAllData();
        // Get user role from localStorage
        const role = localStorage.getItem('role');
        setUserRole(role || '');
    }, []);

    // Reset pagination when tab changes
    useEffect(() => {
        setCurrentPage(1);
    }, [activeTab]);

    const fetchAllData = async () => {
        setLoading(true);
        try {
            // Fetch both bookings and reservations simultaneously
            const [bookingsResponse, reservationsResponse] = await Promise.all([
                getAllBookings(),
                getAllReservations()
            ]);
            
            setBookings(bookingsResponse.data || []);
            setReservations(reservationsResponse.data || []);
        } catch (error) {
            console.error('Error fetching data:', error);
            toast.error('Failed to fetch data');
        } finally {
            setLoading(false);
        }
    };

    // Separate function to refresh data after operations
    const refreshData = async () => {
        try {
            const [bookingsResponse, reservationsResponse] = await Promise.all([
                getAllBookings(),
                getAllReservations()
            ]);
            
            setBookings(bookingsResponse.data || []);
            setReservations(reservationsResponse.data || []);
        } catch (error) {
            console.error('Error refreshing data:', error);
            toast.error('Failed to refresh data');
        }
    };

    // Format date array to readable string
    const formatDate = (dateArray) => {
        if (!dateArray || dateArray.length < 3) return 'N/A';
        const [year, month, day] = dateArray;
        return `${day}/${month}/${year}`;
    };

    // Format time array to readable string
    const formatTime = (timeArray) => {
        if (!timeArray || timeArray.length < 2) return 'N/A';
        const [hour, minute] = timeArray;
        return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    };

    // Get customer name based on item type
    const getCustomerName = (item, type) => {
        if (type === 'booking') {
            return item.customer?.fname || 'Unknown Customer';
        } else {
            return item.customerFirstName || 'Unknown Customer';
        }
    };

    // Get room number based on item type
    const getRoomNumber = (item, type) => {
        if (type === 'booking') {
            return item.room?.roomNumber || 'N/A';
        } else {
            return item.roomNumber || 'N/A';
        }
    };

    // Get total amount based on item type
    const getTotalAmount = (item, type) => {
        return item.totalAmount || 0;
    };

    // Handle booking status update
    const handleUpdateBookingStatus = async (bookingId, newStatus) => {
        try {
            await updateBookingStatus(bookingId, newStatus);
            toast.success(`Booking status updated to ${newStatus}`);
            refreshData();
        } catch (error) {
            console.error('Error updating booking status:', error);
            toast.error('Failed to update booking status');
        }
    };

    // Handle reservation action
    const handleReservationAction = async (reservationId, action) => {
        try {
            await confirmorCancelReservation(reservationId, action);
            toast.success(`Reservation ${action}ed successfully`);
            refreshData();
        } catch (error) {
            console.error(`Error ${action}ing reservation:`, error);
            toast.error(`Failed to ${action} reservation`);
        }
    };

    // Handle payment
    const handlePayment = async (item, type) => {
        const amount = getTotalAmount(item, type);
        const customerName = getCustomerName(item, type);
        const roomNumber = getRoomNumber(item, type);

        // Step 1: Choose payment method
        const paymentMethodResult = await Swal.fire({
            title: 'Select Payment Method',
            html: `
                <div class="text-left mb-4">
                    <div class="bg-gray-100 p-4 rounded-lg mb-4">
                        <p><strong>Amount:</strong> LKR ${amount.toLocaleString()}</p>
                        <p><strong>Customer:</strong> ${customerName}</p>
                        <p><strong>Room:</strong> ${roomNumber}</p>
                    </div>
                    <p class="mb-4">Choose your preferred payment method:</p>
                </div>
            `,
            icon: 'question',
            showCancelButton: true,
            showDenyButton: true,
            confirmButtonText: '<i class="fas fa-credit-card"></i> Card Payment',
            denyButtonText: '<i class="fas fa-money-bill"></i> Cash Payment',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#A27B5C',
            denyButtonColor: '#10B981',
            cancelButtonColor: '#6b7280',
            customClass: {
                popup: 'rounded-xl',
                title: 'text-xl font-bold text-gray-800',
                confirmButton: 'px-6 py-2 rounded-lg font-medium mr-2',
                denyButton: 'px-6 py-2 rounded-lg font-medium mr-2',
                cancelButton: 'px-6 py-2 rounded-lg font-medium'
            },
            buttonsStyling: false
        });

        if (paymentMethodResult.isConfirmed) {
            // Card Payment
            await handleCardPayment(item, type, amount, customerName, roomNumber);
        } else if (paymentMethodResult.isDenied) {
            // Cash Payment
            await handleCashPayment(item, type, amount, customerName, roomNumber);
        }
    };

    // Handle Card Payment
    const handleCardPayment = async (item, type, amount, customerName, roomNumber) => {
        const cardPaymentResult = await Swal.fire({
            title: 'Card Payment Details',
            html: `
                <div class="text-left">
                    <div class="bg-gray-100 p-4 rounded-lg mb-4">
                        <p><strong>Amount:</strong> LKR ${amount.toLocaleString()}</p>
                        <p><strong>Customer:</strong> ${customerName}</p>
                        <p><strong>Room:</strong> ${roomNumber}</p>
                    </div>
                    <div class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Card Number *</label>
                            <input id="cardNumber" type="text" class="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="1234 5678 9012 3456" maxlength="19">
                        </div>
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Expiry Date *</label>
                                <input id="expiryDate" type="text" class="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="MM/YY" maxlength="5">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">CVV *</label>
                                <input id="cvv" type="password" class="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="123" maxlength="4">
                            </div>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Cardholder Name *</label>
                            <input id="cardholderName" type="text" class="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="John Doe">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Payment Amount *</label>
                            <input id="paymentAmount" type="number" class="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" value="${amount}" min="0">
                        </div>
                    </div>
                </div>
            `,
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: 'Process Payment',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#A27B5C',
            cancelButtonColor: '#6b7280',
            customClass: {
                popup: 'rounded-xl max-w-md',
                title: 'text-xl font-bold text-gray-800',
                confirmButton: 'px-6 py-2 rounded-lg font-medium',
                cancelButton: 'px-6 py-2 rounded-lg font-medium'
            },
            buttonsStyling: false,
            preConfirm: () => {
                const cardNumber = document.getElementById('cardNumber').value;
                const expiryDate = document.getElementById('expiryDate').value;
                const cvv = document.getElementById('cvv').value;
                const cardholderName = document.getElementById('cardholderName').value;
                const paymentAmount = document.getElementById('paymentAmount').value;

                if (!cardNumber || !expiryDate || !cvv || !cardholderName || !paymentAmount) {
                    Swal.showValidationMessage('Please fill in all required fields');
                    return false;
                }

                if (paymentAmount <= 0) {
                    Swal.showValidationMessage('Payment amount must be greater than 0');
                    return false;
                }

                return {
                    cardNumber: cardNumber.replace(/\s/g, ''),
                    expiryDate,
                    cvv,
                    cardholderName,
                    paymentAmount: parseFloat(paymentAmount)
                };
            },
            didOpen: () => {
                // Format card number input
                const cardNumberInput = document.getElementById('cardNumber');
                cardNumberInput.addEventListener('input', (e) => {
                    let value = e.target.value.replace(/\s/g, '');
                    let formattedValue = value.match(/.{1,4}/g)?.join(' ');
                    if (formattedValue) {
                        e.target.value = formattedValue;
                    }
                });

                // Format expiry date input
                const expiryInput = document.getElementById('expiryDate');
                expiryInput.addEventListener('input', (e) => {
                    let value = e.target.value.replace(/\D/g, '');
                    if (value.length >= 2) {
                        value = value.substring(0, 2) + '/' + value.substring(2, 4);
                    }
                    e.target.value = value;
                });

                // CVV input - numbers only
                const cvvInput = document.getElementById('cvv');
                cvvInput.addEventListener('input', (e) => {
                    e.target.value = e.target.value.replace(/\D/g, '');
                });
            }
        });

        if (cardPaymentResult.isConfirmed) {
            await processPayment(item, type, cardPaymentResult.value.paymentAmount, 'CARD', cardPaymentResult.value);
        }
    };

    // Handle Cash Payment
    const handleCashPayment = async (item, type, amount, customerName, roomNumber) => {
        const cashPaymentResult = await Swal.fire({
            title: 'Cash Payment',
            html: `
                <div class="text-left">
                    <div class="bg-gray-100 p-4 rounded-lg mb-4">
                        <p><strong>Total Amount:</strong> LKR ${amount.toLocaleString()}</p>
                        <p><strong>Customer:</strong> ${customerName}</p>
                        <p><strong>Room:</strong> ${roomNumber}</p>
                    </div>
                    <div class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Cash Amount Received *</label>
                            <input id="cashAmount" type="number" class="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" value="${amount}" min="0" step="0.01">
                        </div>
                        <div id="changeAmount" class="hidden">
                            <label class="block text-sm font-medium text-gray-700 mb-2">Change to Return</label>
                            <div class="w-full p-3 border border-gray-300 rounded-lg bg-gray-50">
                                <span id="changeValue" class="text-lg font-semibold text-green-600">LKR 0.00</span>
                            </div>
                        </div>
                    </div>
                </div>
            `,
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: 'Process Cash Payment',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#10B981',
            cancelButtonColor: '#6b7280',
            customClass: {
                popup: 'rounded-xl',
                title: 'text-xl font-bold text-gray-800',
                confirmButton: 'px-6 py-2 rounded-lg font-medium',
                cancelButton: 'px-6 py-2 rounded-lg font-medium'
            },
            buttonsStyling: false,
            preConfirm: () => {
                const cashAmount = parseFloat(document.getElementById('cashAmount').value);

                if (!cashAmount || cashAmount <= 0) {
                    Swal.showValidationMessage('Please enter a valid cash amount');
                    return false;
                }

                if (cashAmount < amount) {
                    Swal.showValidationMessage(`Cash amount must be at least LKR ${amount.toLocaleString()}`);
                    return false;
                }

                return {
                    cashAmount,
                    change: cashAmount - amount
                };
            },
            didOpen: () => {
                const cashAmountInput = document.getElementById('cashAmount');
                const changeAmountDiv = document.getElementById('changeAmount');
                const changeValue = document.getElementById('changeValue');

                cashAmountInput.addEventListener('input', (e) => {
                    const cashAmount = parseFloat(e.target.value) || 0;
                    const change = cashAmount - amount;

                    if (change >= 0) {
                        changeAmountDiv.classList.remove('hidden');
                        changeValue.textContent = `LKR ${change.toLocaleString()}`;
                        changeValue.className = change > 0 ? 'text-lg font-semibold text-green-600' : 'text-lg font-semibold text-gray-600';
                    } else {
                        changeAmountDiv.classList.add('hidden');
                    }
                });
            }
        });

        if (cashPaymentResult.isConfirmed) {
            await processPayment(item, type, amount, 'CASH', cashPaymentResult.value);
        }
    };

    // Process Payment
    const processPayment = async (item, type, paymentAmount, paymentMethod, paymentDetails) => {
        try {
            setLoading(true);

            Swal.fire({
                title: 'Processing Payment...',
                text: 'Please wait while we process your payment.',
                allowOutsideClick: false,
                allowEscapeKey: false,
                showConfirmButton: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });

            // Make payment using the service
            await makePayment(item.id, paymentAmount);

            // Update booking status to paid
            if (type === 'booking') {
                await handleUpdateBookingStatus(item.id, 'Paid');
            } else {
                await handleReservationAction(item.id, 'confirm');
            }

            // Show success message with payment details
            const successHtml = `
                <div class="text-left">
                    <div class="bg-green-50 p-4 rounded-lg mb-4">
                        <p><strong>Payment Method:</strong> ${paymentMethod}</p>
                        <p><strong>Amount Paid:</strong> LKR ${paymentAmount.toLocaleString()}</p>
                        ${paymentMethod === 'CASH' && paymentDetails.change > 0 ?
                    `<p><strong>Change Returned:</strong> LKR ${paymentDetails.change.toLocaleString()}</p>` :
                    ''
                }
                        ${paymentMethod === 'CARD' ?
                    `<p><strong>Card:</strong> ****${paymentDetails.cardNumber.slice(-4)}</p>` :
                    ''
                }
                    </div>
                    <p class="text-center text-green-600 font-medium">Payment processed successfully!</p>
                </div>
            `;

            Swal.fire({
                title: 'Payment Successful!',
                html: successHtml,
                icon: 'success',
                confirmButtonColor: '#A27B5C',
                customClass: {
                    popup: 'rounded-xl',
                    confirmButton: 'px-6 py-2 rounded-lg font-medium'
                },
                buttonsStyling: false
            });

            toast.success('Payment processed successfully!');
        } catch (error) {
            console.error('Payment processing error:', error);

            const errorMessage = error.response?.data?.message || 'Payment processing failed. Please try again.';

            Swal.fire({
                title: 'Payment Failed!',
                text: errorMessage,
                icon: 'error',
                confirmButtonColor: '#A27B5C',
                customClass: {
                    popup: 'rounded-xl',
                    confirmButton: 'px-6 py-2 rounded-lg font-medium'
                },
                buttonsStyling: false
            });

            toast.error('Payment processing failed');
        } finally {
            setLoading(false);
        }
    };

    // Handle delete booking
    const handleDeleteBooking = async (bookingId) => {
        const booking = bookings.find(b => b.id === bookingId);

        const result = await Swal.fire({
            title: 'Delete Booking?',
            html: `
                <div class="text-left">
                    <p class="mb-2">Are you sure you want to delete this booking?</p>
                    <div class="bg-gray-100 p-3 rounded-lg">
                        <p><strong>Customer:</strong> ${getCustomerName(booking, 'booking')}</p>
                        <p><strong>Room:</strong> ${getRoomNumber(booking, 'booking')}</p>
                        <p><strong>Amount:</strong> LKR ${getTotalAmount(booking, 'booking').toLocaleString()}</p>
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
                confirmButton: 'px-6 py-2 rounded-lg font-medium',
                cancelButton: 'px-6 py-2 rounded-lg font-medium'
            },
            buttonsStyling: false
        });

        if (result.isConfirmed) {
            try {
                Swal.fire({
                    title: 'Deleting...',
                    text: 'Please wait while we delete the booking.',
                    allowOutsideClick: false,
                    allowEscapeKey: false,
                    showConfirmButton: false,
                    didOpen: () => {
                        Swal.showLoading();
                    }
                });

                await deleteBooking(bookingId);

                Swal.fire({
                    title: 'Deleted!',
                    text: 'Booking has been deleted successfully.',
                    icon: 'success',
                    confirmButtonColor: '#A27B5C',
                    customClass: {
                        popup: 'rounded-xl',
                        confirmButton: 'px-6 py-2 rounded-lg font-medium'
                    },
                    buttonsStyling: false
                });

                toast.success('Booking deleted successfully');
                refreshData();
            } catch (error) {
                console.error('Error deleting booking:', error);

                Swal.fire({
                    title: 'Delete Failed!',
                    text: 'Failed to delete booking. Please try again.',
                    icon: 'error',
                    confirmButtonColor: '#A27B5C',
                    customClass: {
                        popup: 'rounded-xl',
                        confirmButton: 'px-6 py-2 rounded-lg font-medium'
                    },
                    buttonsStyling: false
                });

                toast.error('Failed to delete booking');
            }
        }
    };

    // Get status color
    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'confirmed':
            case 'paid':
                return 'bg-green-100 text-green-800';
            case 'pending':
                return 'bg-yellow-100 text-yellow-800';
            case 'cancelled':
            case 'canceled':
                return 'bg-red-100 text-red-800';
            case 'completed':
            case 'booked':
                return 'bg-blue-100 text-blue-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    // Filter data based on search and status
// Filter data based on search and status
const filteredData = () => {
    const data = activeTab === 'bookings' ? bookings : reservations;
    
    // First filter based on search and status
    const filtered = data.filter(item => {
        const customerName = getCustomerName(item, activeTab.slice(0, -1));
        const roomNumber = getRoomNumber(item, activeTab.slice(0, -1));

        const matchesSearch = searchTerm === '' ||
            customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            roomNumber.toString().includes(searchTerm);

        const matchesStatus = statusFilter === 'all' ||
            (item.status || '').toLowerCase() === statusFilter.toLowerCase();

        return matchesSearch && matchesStatus;
    });

    // Sort bookings to show PAID status last
    if (activeTab === 'bookings') {
        return filtered.sort((a, b) => {
            const statusA = (a.status || '').toLowerCase();
            const statusB = (b.status || '').toLowerCase();
            
            // If both are PAID or both are not PAID, maintain original order
            if ((statusA === 'paid' && statusB === 'paid') || 
                (statusA !== 'paid' && statusB !== 'paid')) {
                return 0;
            }
            
            // If A is PAID and B is not, A comes after B (A > B)
            if (statusA === 'paid' && statusB !== 'paid') {
                return 1;
            }
            
            // If B is PAID and A is not, A comes before B (A < B)
            if (statusB === 'paid' && statusA !== 'paid') {
                return -1;
            }
            
            return 0;
        });
    }

    // Sort reservations to show PENDING status first
    if (activeTab === 'reservations') {
        return filtered.sort((a, b) => {
            const statusA = (a.status || '').toLowerCase();
            const statusB = (b.status || '').toLowerCase();
                        if ((statusA === 'pending' && statusB === 'pending') || 
                (statusA !== 'pending' && statusB !== 'pending')) {
                return 0;
            }
            
            if (statusA === 'pending' && statusB !== 'pending') {
                return -1;
            }
            
            if (statusB === 'pending' && statusA !== 'pending') {
                return 1;
            }
            
            return 0;
        });
    }

    return filtered;
};

    // Pagination logic
    const totalItems = filteredData().length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredData().slice(indexOfFirstItem, indexOfLastItem);

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    // Detail Modal Component
    const DetailModal = ({ isOpen, onClose, item, type }) => {
        if (!isOpen || !item) return null;

        const handleBackdropClick = (e) => {
            if (e.target === e.currentTarget) {
                onClose();
            }
        };

        return (
            <div
                className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4"
                onClick={handleBackdropClick}
            >
                <div
                    className="bg-white rounded-lg sm:rounded-xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex justify-between items-center p-4 sm:p-6 border-b border-gray-200 bg-gradient-to-r from-[#A27B5C] to-[#8B6A47] text-white">
                        <h2 className="text-lg sm:text-xl font-bold">
                            {type === 'booking' ? 'Booking' : 'Reservation'} Details
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white/20 rounded-full transition duration-200"
                        >
                            ×
                        </button>
                    </div>

                    <div className="p-4 sm:p-6 space-y-4 overflow-y-auto max-h-[70vh]">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-3">
                                <div>
                                    <p className="text-xs sm:text-sm text-gray-600 font-medium">Customer Name</p>
                                    <p className="text-gray-600 font-semibold text-sm sm:text-base">{getCustomerName(item, type)}</p>
                                </div>
                                <div>
                                    <p className="text-xs sm:text-sm text-gray-600 font-medium">Room Number</p>
                                    <p className="text-gray-600 font-semibold text-sm sm:text-base">{getRoomNumber(item, type)}</p>
                                </div>
                                <div>
                                    <p className="text-xs sm:text-sm text-gray-600 font-medium">
                                        {type === 'booking' ? 'Check-in Date' : 'Reserved From'}
                                    </p>
                                    <p className="text-gray-600 font-semibold text-sm sm:text-base">
                                        {type === 'booking'
                                            ? formatDate(item.checkInDate)
                                            : formatDate(item.reservedFromDate)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs sm:text-sm text-gray-600 font-medium">
                                        {type === 'booking' ? 'Check-in Time' : 'Reserved From Time'}
                                    </p>
                                    <p className="text-gray-600 font-semibold text-sm sm:text-base">
                                        {type === 'booking'
                                            ? formatTime(item.checkInTime)
                                            : formatTime(item.reservedFromTime)}
                                    </p>
                                </div>
                                <div>
                                    <p className=" text-gray-600 text-xs sm:text-sm  font-medium">
                                        {type === 'booking' ? 'Check-out Date' : 'Reserved Until'}
                                    </p>
                                    <p className="text-gray-600 font-semibold text-sm sm:text-base">
                                        {type === 'booking'
                                            ? formatDate(item.checkOutDate)
                                            : formatDate(item.reservedUntilDate)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs sm:text-sm text-gray-600 font-medium">
                                        {type === 'booking' ? 'Check-out Time' : 'Reserved Until Time'}
                                    </p>
                                    <p className="text-gray-600 font-semibold text-sm sm:text-base">
                                        {type === 'booking'
                                            ? formatTime(item.checkOutTime)
                                            : formatTime(item.reservedUntilTime)}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div>
                                    <p className="text-xs sm:text-sm text-gray-600 font-medium">Status</p>
                                    <span className={`inline-block text-gray-600 px-3 py-1 rounded-full text-xs sm:text-sm font-medium ${getStatusColor(item.status)}`}>
                                        {item.status || 'N/A'}
                                    </span>
                                </div>
                                <div>
                                    <p className="text-xs sm:text-sm text-gray-600 font-medium">Total Amount</p>
                                    <p className="font-bold text-lg sm:text-xl text-[#A27B5C]">
                                        LKR {getTotalAmount(item, type).toLocaleString()}
                                    </p>
                                </div>
                                {type === 'booking' && (
                                    <>
                                        <div>
                                            <p className="text-xs sm:text-sm text-gray-600 font-medium">Contact</p>
                                            <p className="text-gray-600 font-semibold text-sm sm:text-base">{item.customer?.phone || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs sm:text-sm text-gray-600 font-medium">Email</p>
                                            <p className="text-gray-600 font-semibold text-sm sm:text-base">{item.customer?.email || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs sm:text-sm text-gray-600 font-medium">Room Boy</p>
                                            <p className="text-gray-600 font-semibold text-sm sm:text-base">{item.roomboy?.username || 'N/A'}</p>
                                        </div>
                                    </>
                                )}
                                {type === 'reservation' && (
                                    <>
                                        <div>
                                            <p className="text-xs sm:text-sm text-gray-600 font-medium">Customer ID</p>
                                            <p className="text-gray-600 font-semibold text-sm sm:text-base">{item.customerId || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs sm:text-sm text-gray-600 font-medium">Room ID</p>
                                            <p className="text-gray-600 font-semibold text-sm sm:text-base">{item.roomId || 'N/A'}</p>
                                        </div>
                                    </>
                                )}

                            </div>
                        </div>

                        {type === 'booking' && item.specialRequest && (
                            <div>
                                <p className="text-xs sm:text-sm text-gray-600 font-medium">Special Request</p>
                                <p className="text-gray-600 font-semibold text-sm sm:text-base">
                                    {item.specialRequest === "" ? "None" : item.specialRequest}
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="p-4 sm:p-6 border-t border-gray-200 flex gap-3">
                        <button
                            onClick={onClose}
                            className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition duration-200 text-sm sm:text-base"
                        >
                            Close
                        </button>
                        {type === 'booking' && item.status !== 'PAID' && (
                            <button
                                onClick={() => {
                                    onClose();
                                    handlePayment(item, type);
                                }}
                                className="flex-1 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition duration-200 flex items-center justify-center gap-2 text-sm sm:text-base"
                            >
                                <FaCreditCard className="w-3 h-3 sm:w-4 sm:h-4" />
                                Process Payment
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    // Item Card Component
    const ItemCard = ({ item, type }) => (
        <div className="bg-white rounded-lg sm:rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition duration-300 relative group">
            <div className="p-3 sm:p-4 lg:p-6">
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                    <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-[#A27B5C] rounded-full flex items-center justify-center flex-shrink-0">
                            {type === 'booking' ? (
                                <FaCalendarAlt className="text-white text-sm sm:text-base lg:text-xl" />
                            ) : (
                                <FaBed className="text-white text-sm sm:text-base lg:text-xl" />
                            )}
                        </div>
                        <div className="min-w-0">
                            <h3 className="text-sm sm:text-base lg:text-lg font-semibold text-[#2C3930] truncate">
                                {getCustomerName(item, type)}
                            </h3>
                            <p className="text-xs sm:text-sm text-gray-600 truncate">
                                ID: {item.id}
                            </p>
                        </div>
                    </div>
                    <span className={`px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs font-medium flex-shrink-0 ${getStatusColor(item.status)}`}>
                        {item.status}
                    </span>
                </div>

                <div className="space-y-1 sm:space-y-2 text-xs sm:text-sm text-[#2C3930]">
                    <p><span className="font-medium">Room:</span> {getRoomNumber(item, type)}</p>
                    <p><span className="font-medium">Date:</span> {formatDate(item.checkInDate || item.reservedFromDate)}</p>
                    <p><span className="font-medium">Amount:</span> LKR {getTotalAmount(item, type).toLocaleString()}</p>
                    {type === 'booking' && (
                        <p className="truncate"><span className="font-medium">Contact:</span> {item.customer?.phone || 'N/A'}</p>
                    )}
                </div>

                <div className="flex flex-wrap gap-2 mt-3 sm:mt-4">
                    <button
                        onClick={() => {
                            if (activeTab === 'bookings') {
                                setSelectedBooking(item);
                            } else {
                                setSelectedReservation(item);
                            }
                            setIsDetailModalOpen(true);
                        }}
                        className="flex-1 bg-blue-500 text-white px-2 py-1.5 sm:px-3 sm:py-2 rounded-md hover:bg-blue-600 transition duration-200 font-medium text-xs sm:text-sm flex items-center justify-center gap-1 sm:gap-2"
                    >
                        <FaEye className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                        <span className="hidden sm:inline">View</span>
                    </button>

                    {activeTab === 'bookings' && item.status !== 'PAID' && (
                        <button
                            onClick={() => handlePayment(item, type)}
                            className="flex-1 bg-green-500 text-white px-2 py-1.5 sm:px-3 sm:py-2 rounded-md hover:bg-green-600 transition duration-200 font-medium text-xs sm:text-sm flex items-center justify-center gap-1 sm:gap-2"
                        >
                            <FaCreditCard className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                            <span className="hidden sm:inline">Pay</span>
                        </button>
                    )}

                    {activeTab === 'bookings' && (
                        <button
                            onClick={() => handleDeleteBooking(item.id)}
                            className="flex-1 bg-red-500 text-white px-2 py-1.5 sm:px-3 sm:py-2 rounded-md hover:bg-red-600 transition duration-200 font-medium text-xs sm:text-sm flex items-center justify-center gap-1 sm:gap-2"
                        >
                            <FaTimesCircle className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                            <span className="hidden sm:inline">Delete</span>
                        </button>
                    )}

                    {activeTab === 'reservations' && item.status === 'PENDING' && (
                        <>
                            <button
                                onClick={() => handleReservationAction(item.id, 'confirm')}
                                className="flex-1 bg-green-500 text-white px-2 py-1.5 sm:px-3 sm:py-2 rounded-md hover:bg-green-600 transition duration-200 font-medium text-xs sm:text-sm flex items-center justify-center gap-1 sm:gap-2"
                            >
                                <FaCheckCircle className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                                <span className="hidden sm:inline">Confirm</span>
                            </button>
                            <button
                                onClick={() => handleReservationAction(item.id, 'cancel')}
                                className="flex-1 bg-red-500 text-white px-2 py-1.5 sm:px-3 sm:py-2 rounded-md hover:bg-red-600 transition duration-200 font-medium text-xs sm:text-sm flex items-center justify-center gap-1 sm:gap-2"
                            >
                                <FaTimesCircle className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                                <span className="hidden sm:inline">Cancel</span>
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );

    // Pagination Component
    const Pagination = () => {
        const pageNumbers = [];
        const maxVisiblePages = 5;

        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage < maxVisiblePages - 1) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pageNumbers.push(i);
        }

        return (
            <div className="flex justify-center items-center space-x-1 sm:space-x-2 mt-6">
                <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`px-2 py-1 sm:px-3 sm:py-2 rounded-md text-xs sm:text-sm font-medium transition flex items-center gap-1 ${currentPage === 1
                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                        : "bg-[#DCD7C9] text-[#2C3930] hover:bg-[#A27B5C] hover:text-white"
                        }`}
                >
                    <FaChevronLeft className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                    <span className="hidden sm:inline">Previous</span>
                    <span className="sm:hidden">Prev</span>
                </button>

                <div className="flex space-x-1 sm:space-x-2 max-w-xs overflow-x-auto">
                    {pageNumbers.map(number => (
                        <button
                            key={number}
                            onClick={() => handlePageChange(number)}
                            className={`px-2 py-1 sm:px-3 sm:py-2 rounded-md text-xs sm:text-sm font-medium transition flex-shrink-0 ${currentPage === number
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
                    className={`px-2 py-1 sm:px-3 sm:py-2 rounded-md text-xs sm:text-sm font-medium transition flex items-center gap-1 ${currentPage === totalPages
                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                        : "bg-[#DCD7C9] text-[#2C3930] hover:bg-[#A27B5C] hover:text-white"
                        }`}
                >
                    <span className="hidden sm:inline">Next</span>
                    <span className="sm:hidden">Next</span>
                    <FaChevronRight className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                </button>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="px-2 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6">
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
                <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-[#2C3930] mb-4 sm:mb-6">
                    Bookings & Reservations
                </h1>
                <div className="flex items-center justify-center h-48 sm:h-64">
                    <div className="text-base sm:text-lg text-gray-500">Loading...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="px-2 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6">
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
                <div>
                    <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-[#2C3930]">
                        Bookings & Reservations
                    </h1>
                    <p className="text-gray-600 mt-1 text-sm sm:text-base">Manage all bookings and reservations</p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className={`grid grid-cols-1 ${userRole === 'ADMIN' ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-3 sm:gap-4 lg:gap-6`}>
                <div className="bg-[#A27B5C] text-white rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs sm:text-sm lg:text-lg font-semibold">Total Bookings</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold">{bookings.length}</p>
                        </div>
                        <FaCalendarAlt className="text-xl sm:text-3xl lg:text-4xl opacity-70" />
                    </div>
                </div>
                <div className="bg-[#3F4F44] text-white rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs sm:text-sm lg:text-lg font-semibold">Total Reservations</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold">{reservations.length}</p>
                        </div>
                        <FaBed className="text-xl sm:text-3xl lg:text-4xl opacity-70" />
                    </div>
                </div>
                {userRole === 'ADMIN' && (
                    <div className="bg-[#2C3930] text-[#DCD7C9] rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-lg">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs sm:text-sm lg:text-lg font-semibold">Total Revenue</p>
                                <p className="text-lg sm:text-2xl lg:text-3xl font-bold">
                                    LKR {(bookings.reduce((sum, booking) => sum + (booking.totalAmount || 0), 0) +
                                        reservations.reduce((sum, reservation) => sum + (reservation.totalAmount || 0), 0)).toLocaleString()}
                                </p>
                            </div>
                            <FaMoneyBillWave className="text-xl sm:text-3xl lg:text-4xl opacity-70" />
                        </div>
                    </div>
                )}
            </div>

            {/* Tabs */}
            <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
                <button
                    onClick={() => {
                        setActiveTab('bookings');
                        setCurrentPage(1);
                    }}
                    className={`flex-1 py-2 px-4 rounded-md font-medium transition text-sm sm:text-base ${activeTab === 'bookings'
                        ? 'bg-[#A27B5C] text-white'
                        : 'text-gray-600 hover:text-gray-800'
                        }`}
                >
                    <FaCalendarAlt className="inline mr-2 w-3 h-3 sm:w-4 sm:h-4" />
                    Bookings ({bookings.length})
                </button>
                <button
                    onClick={() => {
                        setActiveTab('reservations');
                        setCurrentPage(1);
                    }}
                    className={`flex-1 py-2 px-4 rounded-md font-medium transition text-sm sm:text-base ${activeTab === 'reservations'
                        ? 'bg-[#A27B5C] text-white'
                        : 'text-gray-600 hover:text-gray-800'
                        }`}
                >
                    <FaBed className="inline mr-2 w-3 h-3 sm:w-4 sm:h-4" />
                    Reservations ({reservations.length})
                </button>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <div className="flex-1">
                    <div className="relative">
                        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3 sm:w-4 sm:h-4" />
                        <input
                            type="text"
                            placeholder="Search by customer name or room number..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-8 sm:pl-10 pr-4 py-2 sm:py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm sm:text-base"
                        />
                    </div>
                </div>
                <div className="sm:w-48">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full p-2 sm:p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm sm:text-base"
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="paid">Paid</option>
                        <option value="booked">Booked</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>
            </div>

            {/* Pagination Info */}
            {totalItems > 0 && (
                <div className="text-xs sm:text-sm text-gray-600 bg-gray-50 p-2 sm:p-3 rounded-md">
                    Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, totalItems)} of {totalItems} {activeTab}
                    (Page {currentPage} of {totalPages})
                </div>
            )}

            {/* Content */}
            {currentItems.length === 0 ? (
                <div className="text-center py-8 sm:py-12">
                    <div className="flex flex-col items-center space-y-4">
                        {activeTab === 'bookings' ? (
                            <FaCalendarAlt className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400" />
                        ) : (
                            <FaBed className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400" />
                        )}
                        <p className="text-gray-500 text-base sm:text-lg">
                            No {activeTab} found matching your criteria.
                        </p>
                        <button
                            onClick={() => {
                                setSearchTerm("");
                                setStatusFilter("all");
                            }}
                            className="text-[#A27B5C] hover:text-[#8B6A47] font-medium text-sm"
                        >
                            Clear filters
                        </button>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                    {currentItems.map((item, index) => (
                        <ItemCard
                            key={item.id || index}
                            item={item}
                            type={activeTab.slice(0, -1)}
                        />
                    ))}
                </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <Pagination />
            )}

            {/* Detail Modal */}
            <DetailModal
                isOpen={isDetailModalOpen}
                onClose={() => setIsDetailModalOpen(false)}
                item={selectedBooking || selectedReservation}
                type={activeTab.slice(0, -1)}
            />
        </div>
    );
}