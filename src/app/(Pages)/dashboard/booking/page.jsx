"use client";
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { getRoomById } from '@/services/RoomService';
import { getCustomerByNic, addCustomer } from '@/services/CustomerService';
import { getRoomboy } from '@/services/EmployeeService';
import { addBooking } from '@/services/BookingService';
import { makeReservation } from '@/services/ReservationService';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { 
  FaBed, 
  FaUser, 
  FaCalendarAlt, 
  FaClock, 
  FaUserTie,
  FaCommentDots,
  FaCheck,
  FaArrowRight,
  FaSpinner,
  FaExclamationTriangle,
  FaArrowLeft,
  FaBookmark,
  FaCalendarCheck
} from 'react-icons/fa';

const BookingPage = () => {
  const searchParams = useSearchParams();
  const roomId = searchParams.get('roomId');

  // States
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [roomData, setRoomData] = useState(null);
  const [roomBoys, setRoomBoys] = useState([]);
  const [error, setError] = useState('');
  const [bookingType, setBookingType] = useState(''); // 'booking' or 'reservation'
  
  // Customer states
const [nationalId, setNationalId] = useState('');
const [customerData, setCustomerData] = useState(null);
const [showCustomerForm, setShowCustomerForm] = useState(false);
const [newCustomer, setNewCustomer] = useState({
  fname: '',
  lname: '',
  email: '',
  phone: '',
  nationalId: '',
  address: '',
  nationality: ''
});

  // Booking/Reservation states
  const [bookingData, setBookingData] = useState({
    roomId: roomId || '',
    customerId: '',
    roomboyId: '',
    checkInDate: '',
    checkInTime: '14:00',
    checkOutDate: '',
    checkOutTime: '12:00',
    specialRequest: ''
  });

  const [success, setSuccess] = useState(false);
  const [completedType, setCompletedType] = useState('');

  // Load initial data
  useEffect(() => {
    if (roomId) {
      loadRoomData();
      loadRoomBoys();
    }
  }, [roomId]);

  const loadRoomData = async () => {
    try {
      setLoading(true);
      const response = await getRoomById(roomId);
      setRoomData(response.data);
      toast.success('Room data loaded successfully!');
    } catch (error) {
      console.error('Error loading room data:', error);
      toast.error('Failed to load room data');
      setError('Failed to load room data');
    } finally {
      setLoading(false);
    }
  };

  const loadRoomBoys = async () => {
    try {
      const response = await getRoomboy();
      console.log('Room boys response:', response);
      
      const roomBoysData = response?.data || [];
      
      setRoomBoys(roomBoysData.filter(roomBoy => 
        roomBoy && 
        roomBoy.id && 
        (roomBoy.username)
      ));
      
      console.log('Filtered room boys:', roomBoysData);
    } catch (error) {
      console.error('Error loading room boys:', error);
      toast.error('Failed to load room boys');
      setRoomBoys([
        { id: 1, username: 'John Doe' },
        { id: 2, username: 'Jane Smith' }
      ]);
    }
  };

  // Step 1: Check customer by National ID
  const handleCheckCustomer = async () => {
    if (!nationalId.trim()) {
      toast.error('Please enter a National ID');
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      const response = await getCustomerByNic(nationalId);
      setCustomerData(response.data);
      setBookingData(prev => ({ ...prev, customerId: response.data.id }));
      toast.success(`Customer found: ${response.data.fname} ${response.data.lname}`);
      setCurrentStep(3); // Skip to booking type selection
    } catch (error) {
      console.log('Full error object:', error);
      
      if (error.response?.status === 404 || 
          error.message?.includes('404') || 
          error.message?.includes('Not Found') ||
          error.message?.includes('Something went wrong')) {
        setShowCustomerForm(true);
        setNewCustomer(prev => ({ ...prev, nationalId: nationalId }));
        toast.info('Customer not found. Please add their details.');
        setCurrentStep(2);
      } else {
        console.error('Error checking customer:', error);
        const errorMessage = error.response?.data?.message || 'An error occurred while checking the customer';
        setError(errorMessage);
        toast.error(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Add new customer
  const handleAddCustomer = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      const response = await addCustomer(newCustomer);
      setCustomerData(response.data);
      setBookingData(prev => ({ ...prev, customerId: response.data.id }));
      toast.success('Customer added successfully!');
      setCurrentStep(3);
    } catch (error) {
      console.error('Error adding customer:', error);
      const errorMessage = error.response?.data?.message || 'Failed to add customer';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Choose booking type
  const handleBookingTypeSelection = (type) => {
    setBookingType(type);
    setCurrentStep(4);
  };

  // Step 4: Create booking or reservation
  const handleSubmitBooking = async (e) => {
    e.preventDefault();
    
    // Validate dates
    if (new Date(bookingData.checkOutDate) <= new Date(bookingData.checkInDate)) {
      toast.error('Check-out date must be after check-in date');
      return;
    }

    try {
      setLoading(true);
      setError('');

      if (bookingType === 'booking') {
        // Create booking
        await addBooking(bookingData);
        setCompletedType('booking');
        toast.success('Booking created successfully!');
      } else {
        // Create reservation
        const reservationData = {
          customerId: bookingData.customerId,
          roomId: parseInt(bookingData.roomId),
          reservedFromDate: bookingData.checkInDate,
          reservedFromTime: bookingData.checkInTime + ':00',
          reservedUntilDate: bookingData.checkOutDate,
          reservedUntilTime: bookingData.checkOutTime + ':00'
        };
        
        await makeReservation(reservationData);
        setCompletedType('reservation');
        toast.success('Reservation created successfully!');
      }
      
      setSuccess(true);
      setCurrentStep(5);
    } catch (error) {
      console.error(`Error creating ${bookingType}:`, error);
      const errorMessage = error.response?.data?.message || `Failed to create ${bookingType}`;
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Go back to previous step
  const handleBackStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setError('');
    }
  };

  if (!roomId) {
    return (
      <div className="min-h-screen bg-[#DCD7C9] px-2 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6">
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
        <div className="max-w-md mx-auto bg-white rounded-lg sm:rounded-xl shadow-xl p-6 text-center">
          <FaExclamationTriangle className="text-4xl text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-red-600 mb-4">No Room Selected</h2>
          <p className="text-gray-600 mb-6">Please select a room first to proceed with booking.</p>
          <button
            onClick={() => window.location.href = '/dashboard/rooms'}
            className="bg-[#A27B5C] text-white py-3 px-6 rounded-lg font-medium hover:bg-[#8B6A47] transition-colors"
          >
            Browse Rooms
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#DCD7C9] px-2 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6">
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

      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#2C3930] mb-2">
            Room Booking & Reservation
          </h1>
          <p className="text-gray-600">Complete your booking or reservation in a few simple steps</p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-2 sm:space-x-4">
            {[1, 2, 3, 4, 5].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`
                  w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-sm sm:text-base
                  ${currentStep >= step 
                    ? 'bg-[#A27B5C] text-white' 
                    : 'bg-gray-200 text-gray-500'
                  }
                `}>
                  {step === 5 && success ? <FaCheck className="w-3 h-3 sm:w-4 sm:h-4" /> : step}
                </div>
                {step < 5 && (
                  <FaArrowRight className={`
                    mx-1 sm:mx-2 w-3 h-3 sm:w-4 sm:h-4 ${currentStep > step ? 'text-[#A27B5C]' : 'text-gray-400'}
                  `} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-center mt-3">
            <div className="text-xs sm:text-sm text-[#2C3930] font-medium text-center">
              {currentStep === 1 && "Check Customer"}
              {currentStep === 2 && "Add Customer Details"}
              {currentStep === 3 && "Choose Type"}
              {currentStep === 4 && `${bookingType === 'booking' ? 'Booking' : 'Reservation'} Details`}
              {currentStep === 5 && "Complete"}
            </div>
          </div>
        </div>

        {/* Room Information Card */}
        {roomData && (
          <div className="bg-white rounded-lg sm:rounded-xl shadow-lg p-4 sm:p-6 mb-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-[#A27B5C] rounded-xl flex items-center justify-center flex-shrink-0">
                <FaBed className="text-white text-xl" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl sm:text-2xl font-bold text-[#2C3930] truncate">
                  Room {roomData.roomNumber || 'N/A'}
                </h2>
                <p className="text-[#A27B5C] font-medium">
                  {roomData.roomType || 'N/A'} • {roomData.bedType || 'N/A'} • LKR {(roomData.price || 0).toLocaleString()}/night
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 sm:px-4 sm:py-3 rounded-lg mb-6 text-sm">
            <div className="flex items-center">
              <FaExclamationTriangle className="w-4 h-4 mr-2 flex-shrink-0" />
              {error}
            </div>
          </div>
        )}

        {/* Step 1: Customer Check */}
        {currentStep === 1 && (
          <div className="bg-white rounded-lg sm:rounded-xl shadow-lg p-6 sm:p-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-[#A27B5C]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaUser className="text-3xl text-[#A27B5C]" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#2C3930] mb-2">
                Customer Information
              </h3>
              <p className="text-gray-600">Enter customer's National ID to check if they exist</p>
            </div>

            <div className="max-w-md mx-auto">
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  National ID *
                </label>
                <input
                  type="text"
                  value={nationalId}
                  onChange={(e) => setNationalId(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900"
                  placeholder="Enter National ID (e.g., 123456789V)"
                />
              </div>

              <button
                onClick={handleCheckCustomer}
                disabled={!nationalId.trim() || loading}
                className="w-full bg-[#A27B5C] text-white py-3 px-6 rounded-lg font-medium hover:bg-[#8B6A47] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <FaSpinner className="animate-spin" />
                ) : (
                  <>
                    <span>Check Customer</span>
                    <FaArrowRight />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Add Customer Form */}
{currentStep === 2 && (
  <div className="bg-white rounded-lg sm:rounded-xl shadow-lg p-6 sm:p-8">
    <div className="text-center mb-6">
      <div className="w-16 h-16 bg-[#A27B5C]/10 rounded-full flex items-center justify-center mx-auto mb-4">
        <FaUser className="text-3xl text-[#A27B5C]" />
      </div>
      <h3 className="text-xl sm:text-2xl font-bold text-[#2C3930] mb-2">
        Add New Customer
      </h3>
      <p className="text-gray-600">Customer not found. Please add their details.</p>
    </div>

    <form onSubmit={handleAddCustomer} className="max-w-2xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            First Name *
          </label>
          <input
            type="text"
            required
            value={newCustomer.fname}
            onChange={(e) => setNewCustomer(prev => ({
              ...prev, fname: e.target.value
            }))}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900"
            placeholder="Enter first name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Last Name *
          </label>
          <input
            type="text"
            required
            value={newCustomer.lname}
            onChange={(e) => setNewCustomer(prev => ({
              ...prev, lname: e.target.value
            }))}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900"
            placeholder="Enter last name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email *
          </label>
          <input
            type="email"
            required
            value={newCustomer.email}
            onChange={(e) => setNewCustomer(prev => ({
              ...prev, email: e.target.value
            }))}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900"
            placeholder="Enter email address"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Phone *
          </label>
          <input
            type="tel"
            required
            value={newCustomer.phone}
            onChange={(e) => setNewCustomer(prev => ({
              ...prev, phone: e.target.value
            }))}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900"
            placeholder="Enter phone number"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            National ID *
          </label>
          <input
            type="text"
            required
            value={newCustomer.nationalId}
            onChange={(e) => setNewCustomer(prev => ({
              ...prev, nationalId: e.target.value
            }))}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900"
            placeholder="Enter National ID"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nationality *
          </label>
          <input
            type="text"
            required
            value={newCustomer.nationality}
            onChange={(e) => setNewCustomer(prev => ({
              ...prev, nationality: e.target.value
            }))}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900"
            placeholder="Enter nationality"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Address *
          </label>
          <input
            type="text"
            required
            value={newCustomer.address}
            onChange={(e) => setNewCustomer(prev => ({
              ...prev, address: e.target.value
            }))}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900"
            placeholder="Enter address"
          />
        </div>
      </div>

      <div className="flex gap-3 sm:gap-4 mt-6">
        <button
          type="button"
          onClick={handleBackStep}
          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium flex items-center justify-center gap-2"
        >
          <FaArrowLeft className="w-4 h-4" />
          Back
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-[#A27B5C] text-white py-3 px-6 rounded-lg font-medium hover:bg-[#8B6A47] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {loading ? (
            <FaSpinner className="animate-spin" />
          ) : (
            <>
              <span>Add Customer & Continue</span>
              <FaArrowRight />
            </>
          )}
        </button>
      </div>
    </form>
  </div>
)}

        {/* Step 3: Choose Booking Type */}
        {currentStep === 3 && customerData && (
          <div className="bg-white rounded-lg sm:rounded-xl shadow-lg p-6 sm:p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-[#A27B5C]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaCalendarAlt className="text-3xl text-[#A27B5C]" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#2C3930] mb-2">
                Choose Booking Type
              </h3>
              <p className="text-gray-600">
                Customer: <span className="font-semibold text-[#A27B5C]">
                  {customerData?.fname || ''} {customerData?.lname || ''}
                </span>
              </p>
            </div>

            <div className="max-w-2xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Booking Option */}
                <div 
                  onClick={() => handleBookingTypeSelection('booking')}
                  className="border-2 border-gray-200 rounded-xl p-6 hover:border-[#A27B5C] hover:shadow-lg transition-all cursor-pointer group"
                >
                  <div className="text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-200 transition-colors">
                      <FaCalendarCheck className="text-2xl text-blue-600" />
                    </div>
                    <h4 className="text-lg font-bold text-[#2C3930] mb-2">Book Now</h4>
                    <p className="text-gray-600 text-sm mb-4">
                      Immediate booking with room assignment and payment processing
                    </p>
                    <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-600">
                      <p>✓ Immediate confirmation</p>
                      <p>✓ Room assignment</p>
                      <p>✓ Payment processing</p>
                    </div>
                  </div>
                </div>

                {/* Reservation Option */}
                <div 
                  onClick={() => handleBookingTypeSelection('reservation')}
                  className="border-2 border-gray-200 rounded-xl p-6 hover:border-[#A27B5C] hover:shadow-lg transition-all cursor-pointer group"
                >
                  <div className="text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-green-200 transition-colors">
                      <FaBookmark className="text-2xl text-green-600" />
                    </div>
                    <h4 className="text-lg font-bold text-[#2C3930] mb-2">Reserve</h4>
                    <p className="text-gray-600 text-sm mb-4">
                      Hold the room for future booking without immediate payment
                    </p>
                    <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-600">
                      <p>✓ Room hold</p>
                      <p>✓ Flexible confirmation</p>
                      <p>✓ No immediate payment</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-center mt-6">
                <button
                  onClick={handleBackStep}
                  className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium flex items-center gap-2"
                >
                  <FaArrowLeft className="w-4 h-4" />
                  Back
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Booking/Reservation Form */}
        {currentStep === 4 && customerData && bookingType && (
          <div className="bg-white rounded-lg sm:rounded-xl shadow-lg p-6 sm:p-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-[#A27B5C]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                {bookingType === 'booking' ? (
                  <FaCalendarCheck className="text-3xl text-[#A27B5C]" />
                ) : (
                  <FaBookmark className="text-3xl text-[#A27B5C]" />
                )}
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#2C3930] mb-2">
                {bookingType === 'booking' ? 'Booking' : 'Reservation'} Details
              </h3>
              <p className="text-gray-600">
                Customer: <span className="font-semibold text-[#A27B5C]">
                  {customerData.fname || ''} {customerData.lname || ''}
                </span>
              </p>
            </div>

            <form onSubmit={handleSubmitBooking} className="max-w-2xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Room
                  </label>
                  <input
                    type="text"
                    value={`Room ${roomData?.roomNumber || bookingData.roomId || ''}`}
                    disabled
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Customer
                  </label>
                  <input
                    type="text"
                    value={`${customerData?.id || ''}`}
                    disabled
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-500"
                  />
                </div>

                {bookingType === 'booking' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <FaUserTie className="inline w-3 h-3 mr-2" />
                      Room Boy *
                    </label>
                    <select
                      required
                      value={bookingData.roomboyId || ''}
                      onChange={(e) => setBookingData(prev => ({
                        ...prev, roomboyId: e.target.value
                      }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900"
                    >
                      <option value="">Select Room Boy</option>
                      {roomBoys && roomBoys.length > 0 ? (
                        roomBoys.map((roomBoy) => (
                          <option key={roomBoy.id} value={roomBoy.id}>
                            {roomBoy.username }
                          </option>
                        ))
                      ) : (
                        <option disabled>No room boys available</option>
                      )}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FaClock className="inline w-3 h-3 mr-2" />
                    {bookingType === 'booking' ? 'Check-in' : 'Start'} Time *
                  </label>
                  <input
                    type="time"
                    required
                    value={bookingData.checkInTime || '14:00'}
                    onChange={(e) => setBookingData(prev => ({
                      ...prev, checkInTime: e.target.value
                    }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FaCalendarAlt className="inline w-3 h-3 mr-2" />
                    {bookingType === 'booking' ? 'Check-in' : 'Start'} Date *
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={bookingData.checkInDate || ''}
                    onChange={(e) => setBookingData(prev => ({
                      ...prev, checkInDate: e.target.value
                    }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900"
                  />
                </div>

                {/* <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FaClock className="inline w-3 h-3 mr-2" />
                    {bookingType === 'booking' ? 'Check-out' : 'End'} Time *
                  </label>
                  <input
                    type="time"
                    required
                    value={bookingData.checkOutTime || '12:00'}
                    onChange={(e) => setBookingData(prev => ({
                      ...prev, checkOutTime: e.target.value
                    }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900"
                  />
                </div> */}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FaCalendarAlt className="inline w-3 h-3 mr-2" />
                    {bookingType === 'booking' ? 'Check-out' : 'End'} Date *
                  </label>
                  <input
                    type="date"
                    required
                    min={bookingData.checkInDate || new Date().toISOString().split('T')[0]}
                    value={bookingData.checkOutDate || ''}
                    onChange={(e) => setBookingData(prev => ({
                      ...prev, checkOutDate: e.target.value
                    }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900"
                  />
                </div>

                {bookingType === 'booking' && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <FaCommentDots className="inline w-3 h-3 mr-2" />
                      Special Requests
                    </label>
                    <textarea
                      value={bookingData.specialRequest || ''}
                      onChange={(e) => setBookingData(prev => ({
                        ...prev, specialRequest: e.target.value
                      }))}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900"
                      placeholder="Any special requests for the room... (Optional)"
                    />
                  </div>
                )}
              </div>

              <div className="flex gap-3 sm:gap-4 mt-6">
                <button
                  type="button"
                  onClick={handleBackStep}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium flex items-center justify-center gap-2"
                >
                  <FaArrowLeft className="w-4 h-4" />
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-[#A27B5C] text-white py-3 px-6 rounded-lg font-medium hover:bg-[#8B6A47] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {loading ? (
                    <FaSpinner className="animate-spin" />
                  ) : (
                    <>
                      <span>Create {bookingType === 'booking' ? 'Booking' : 'Reservation'}</span>
                      <FaCheck />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Step 5: Success */}
        {currentStep === 5 && success && (
          <div className="bg-white rounded-lg sm:rounded-xl shadow-lg p-6 sm:p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FaCheck className="text-2xl text-green-600" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-[#2C3930] mb-4">
              {completedType === 'booking' ? 'Booking' : 'Reservation'} Created Successfully!
            </h3>
            <div className="bg-[#A27B5C]/10 rounded-lg p-4 mb-6">
              <p className="text-[#2C3930] font-medium">
                Room {roomData?.roomNumber || 'N/A'} has been {completedType === 'booking' ? 'booked' : 'reserved'} for
              </p>
              <p className="text-[#A27B5C] font-semibold text-lg">
                {customerData?.fname || ''} {customerData?.lname || ''}
              </p>
              <p className="text-gray-600 text-sm mt-2">
                {completedType === 'booking' ? 'Check-in' : 'Start'}: {bookingData.checkInDate ? new Date(bookingData.checkInDate).toLocaleDateString() : 'N/A'} at {bookingData.checkInTime || 'N/A'}
              </p>
              <p className="text-gray-600 text-sm">
                {completedType === 'booking' ? 'Check-out' : 'End'}: {bookingData.checkOutDate ? new Date(bookingData.checkOutDate).toLocaleDateString() : 'N/A'} at {bookingData.checkOutTime || 'N/A'}
              </p>
            </div>
            <p className="text-gray-600 mb-6">
              The {completedType} has been created and the customer will be notified.
            </p>
            <div className="flex gap-3 sm:gap-4 justify-center">
              <button
                onClick={() => window.location.href = '/dashboard/rooms'}
                className="px-4 py-3 border border-[#A27B5C] text-[#A27B5C] rounded-lg font-medium hover:bg-[#A27B5C]/10 transition-colors"
              >
                {completedType === 'booking' ? 'Book' : 'Reserve'} Another Room
              </button>
              <button
                onClick={() => window.location.href = '/dashboard'}
                className="bg-[#A27B5C] text-white px-6 py-3 rounded-lg font-medium hover:bg-[#8B6A47] transition-colors"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingPage;