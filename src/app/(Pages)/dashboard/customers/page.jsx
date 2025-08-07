'use client';
import React, { useState, useEffect, useCallback } from "react";
import { getAllCustomers, deleteCustomer, addCustomer, updateCustomer } from "@/services/CustomerService";
import { FaUser, FaUsers, FaSyncAlt, FaGlobe, FaPhone, FaEnvelope, FaIdCard, FaMapMarkerAlt, FaChevronLeft, FaChevronRight, FaTrash, FaEdit, FaPlus, FaTimes, FaSave } from 'react-icons/fa';
import { toast, ToastContainer } from 'react-toastify';
import Swal from 'sweetalert2';
import 'react-toastify/dist/ReactToastify.css';

// Move AddEditModal outside of the main component
const AddEditModal = ({ 
  isEditing, 
  formData, 
  formLoading, 
  onInputChange, 
  onSubmit, 
  onClose 
}) => {
  const handleBackdropClick = useCallback((e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }, [onClose]);

  const handleFormSubmit = useCallback((e) => {
    e.preventDefault();
    onSubmit(e);
  }, [onSubmit]);

  return (
    <div 
      className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center h-full justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <div 
        className="bg-white rounded-lg sm:rounded-xl p-4 sm:p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg sm:text-xl font-semibold text-gray-900">
            {isEditing ? 'Edit Customer' : 'Add New Customer'}
          </h3>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 transition duration-200"
            type="button"
          >
            <FaTimes className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* First Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FaUser className="inline w-3 h-3 mr-2" />
                First Name *
              </label>
              <input
                type="text"
                name="fname"
                value={formData.fname || ''}
                onChange={onInputChange}
                required
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900 bg-white"
                placeholder="Enter first name"
                autoComplete="given-name"
              />
            </div>

            {/* Last Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FaUser className="inline w-3 h-3 mr-2" />
                Last Name *
              </label>
              <input
                type="text"
                name="lname"
                value={formData.lname || ''}
                onChange={onInputChange}
                required
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900 bg-white"
                placeholder="Enter last name"
                autoComplete="family-name"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FaEnvelope className="inline w-3 h-3 mr-2" />
                Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email || ''}
                onChange={onInputChange}
                required
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900 bg-white"
                placeholder="Enter email address"
                autoComplete="email"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FaPhone className="inline w-3 h-3 mr-2" />
                Phone
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone || ''}
                onChange={onInputChange}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900 bg-white"
                placeholder="Enter phone number"
                autoComplete="tel"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Nationality */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FaGlobe className="inline w-3 h-3 mr-2" />
                Nationality
              </label>
              <input
                type="text"
                name="nationality"
                value={formData.nationality || ''}
                onChange={onInputChange}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900 bg-white"
                placeholder="Enter nationality"
                autoComplete="country"
              />
            </div>

            {/* National ID */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FaIdCard className="inline w-3 h-3 mr-2" />
                National ID
              </label>
              <input
                type="text"
                name="nationalId"
                value={formData.nationalId || ''}
                onChange={onInputChange}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900 bg-white"
                placeholder="Enter national ID"
                autoComplete="off"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FaMapMarkerAlt className="inline w-3 h-3 mr-2" />
              Address
            </label>
            <textarea
              name="address"
              value={formData.address || ''}
              onChange={onInputChange}
              rows={3}
              className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900 bg-white resize-none"
              placeholder="Enter address"
              autoComplete="street-address"
            />
          </div>

          {/* Form Actions */}
          <div className="flex gap-3 sm:gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition duration-200 text-sm sm:text-base"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formLoading}
              className="flex-1 px-4 py-2 bg-[#A27B5C] text-white rounded-md hover:bg-[#8B6A47] transition duration-200 flex items-center justify-center gap-2 text-sm sm:text-base disabled:opacity-50"
            >
              {formLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  {isEditing ? 'Updating...' : 'Adding...'}
                </>
              ) : (
                <>
                  <FaSave className="w-3 h-3 sm:w-4 sm:h-4" />
                  {isEditing ? 'Update Customer' : 'Add Customer'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [customersPerPage] = useState(12);
  const [searchTerm, setSearchTerm] = useState("");
  const [nationalityFilter, setNationalityFilter] = useState("all");
  const [deleteLoading, setDeleteLoading] = useState(null);
  
  // Add/Edit Modal States
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentCustomer, setCurrentCustomer] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formData, setFormData] = useState({
    fname: '',
    lname: '',
    nationality: '',
    phone: '',
    address: '',
    email: '',
    nationalId: ''
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await getAllCustomers();
      setCustomers(response.data);
      toast.success('Customers loaded successfully!');
      console.log('Customers fetched successfully:', response.data);
    } catch (error) {
      console.error('Error fetching customers:', error);
      setError('Failed to fetch customers');
      toast.error('Failed to load customers - showing fallback data');
      
      // Enhanced fallback data
      setCustomers([
        {
          id: 101,
          fname: "John",
          lname: "Doe",
          nationality: "Sri Lankan",
          phone: "0701234707",
          address: "Colombo 05",
          email: "john.doe@example.com",
          nationalId: "123456689V",
        },
        {
          id: 102,
          fname: "Jane",
          lname: "Smith",
          nationality: "British",
          phone: "0771234567",
          address: "London, UK",
          email: "jane.smith@example.com",
          nationalId: "987654321",
        },
        {
          id: 103,
          fname: "Mike",
          lname: "Johnson",
          nationality: "American",
          phone: "0759876543",
          address: "New York, USA",
          email: "mike.johnson@example.com",
          nationalId: "456789123",
        },
        {
          id: 104,
          fname: "Priya",
          lname: "Patel",
          nationality: "Indian",
          phone: "0712345678",
          address: "Mumbai, India",
          email: "priya.patel@example.com",
          nationalId: "789123456",
        },
        {
          id: 105,
          fname: "Alex",
          lname: "Chen",
          nationality: "Chinese",
          phone: "0787654321",
          address: "Beijing, China",
          email: "alex.chen@example.com",
          nationalId: "321654987",
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Delete functionality with SweetAlert2
  const handleDeleteCustomer = useCallback(async (customerId) => {
    try {
      setDeleteLoading(customerId);
      await deleteCustomer(customerId);
      
      setCustomers(prev => prev.filter(customer => customer.id !== customerId));
      
      // Success alert
      Swal.fire({
        icon: 'success',
        title: 'Deleted!',
        text: 'Customer has been deleted successfully.',
        confirmButtonColor: '#A27B5C',
        timer: 2000,
        showConfirmButton: false
      });
      
      const remainingCustomers = customers.filter(customer => customer.id !== customerId);
      const newTotalPages = Math.ceil(remainingCustomers.length / customersPerPage);
      if (currentPage > newTotalPages && newTotalPages > 0) {
        setCurrentPage(1);
      }
    } catch (error) {
      console.error('Error deleting customer:', error);
      // Error alert
      Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: 'Failed to delete customer. Please try again.',
        confirmButtonColor: '#A27B5C'
      });
    } finally {
      setDeleteLoading(null);
    }
  }, [customers, customersPerPage, currentPage]);

  const confirmDelete = useCallback((customer) => {
    Swal.fire({
      title: 'Are you sure?',
      html: `You want to delete <strong>${customer.fname} ${customer.lname}</strong>?<br/>This action cannot be undone.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      customClass: {
        confirmButton: 'px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition duration-200 mr-3',
        cancelButton: 'px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition duration-200'
      },
      buttonsStyling: false
    }).then((result) => {
      if (result.isConfirmed) {
        handleDeleteCustomer(customer.id);
      }
    });
  }, [handleDeleteCustomer]);

  // Add/Edit functionality
  const handleAddCustomer = useCallback(() => {
    setIsEditing(false);
    setCurrentCustomer(null);
    setFormData({
      fname: '',
      lname: '',
      nationality: '',
      phone: '',
      address: '',
      email: '',
      nationalId: ''
    });
    setShowAddEditModal(true);
  }, []);

  const handleEditCustomer = useCallback((customer) => {
    setIsEditing(true);
    setCurrentCustomer(customer);
    setFormData({
      fname: customer.fname || '',
      lname: customer.lname || '',
      nationality: customer.nationality || '',
      phone: customer.phone || '',
      address: customer.address || '',
      email: customer.email || '',
      nationalId: customer.nationalId || ''
    });
    setShowAddEditModal(true);
  }, []);

  const handleFormSubmit = useCallback(async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.fname?.trim() || !formData.lname?.trim() || !formData.email?.trim()) {
      toast.error('Please fill in all required fields (First Name, Last Name, Email)');
      return;
    }

    try {
      setFormLoading(true);
      
      if (isEditing) {
        // Update customer
        const response = await updateCustomer(currentCustomer.id, formData);
        
        // Update local state
        setCustomers(prev => prev.map(customer => 
          customer.id === currentCustomer.id 
            ? { ...customer, ...formData }
            : customer
        ));
        
        toast.success('Customer updated successfully!');
      } else {
        // Add new customer
        const response = await addCustomer(formData);
        
        // Add to local state (assuming API returns the created customer with ID)
        const newCustomer = response.data || { ...formData, id: Date.now() };
        setCustomers(prev => [newCustomer, ...prev]);
        
        toast.success('Customer added successfully!');
      }
      
      setShowAddEditModal(false);
      resetForm();
      
    } catch (error) {
      console.error('Error saving customer:', error);
      const errorMessage = error.response?.data?.message || 
                          (isEditing ? 'Failed to update customer' : 'Failed to add customer');
      toast.error(errorMessage);
    } finally {
      setFormLoading(false);
    }
  }, [formData, isEditing, currentCustomer]);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  const resetForm = useCallback(() => {
    setFormData({
      fname: '',
      lname: '',
      nationality: '',
      phone: '',
      address: '',
      email: '',
      nationalId: ''
    });
    setCurrentCustomer(null);
    setIsEditing(false);
  }, []);

  const closeAddEditModal = useCallback(() => {
    setShowAddEditModal(false);
    resetForm();
  }, [resetForm]);

  // Filter customers based on search and nationality
  const filteredCustomers = customers.filter(customer => {
  const matchesSearch = 
    (customer.fname || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (customer.lname || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (customer.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (customer.phone || '').includes(searchTerm);
    
    const matchesNationality = nationalityFilter === "all" || 
      customer.nationality.toLowerCase() === nationalityFilter.toLowerCase();
    
    return matchesSearch && matchesNationality;
  });

  // Get unique nationalities for filter
  const uniqueNationalities = [...new Set(customers.map(c => c.nationality))];

  // Pagination logic
  const indexOfLastCustomer = currentPage * customersPerPage;
  const indexOfFirstCustomer = indexOfLastCustomer - customersPerPage;
  const currentCustomers = filteredCustomers.slice(indexOfFirstCustomer, indexOfLastCustomer);
  const totalPages = Math.ceil(filteredCustomers.length / customersPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const CustomerCard = ({ customer }) => (
    <div className="bg-white rounded-lg sm:rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition duration-300 relative group">
      <div className="p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#A27B5C] rounded-full flex items-center justify-center flex-shrink-0">
              <FaUser className="text-white text-lg sm:text-xl" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-semibold text-[#2C3930] truncate">
                {customer.fname} {customer.lname}
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 truncate">
                ID: {customer.id}
              </p>
            </div>
          </div>
          <span className="px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 flex-shrink-0">
            {customer.nationality}
          </span>
        </div>
        
        <div className="space-y-2 text-xs sm:text-sm text-[#2C3930]">
          <div className="flex items-center space-x-2">
            <FaPhone className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500 flex-shrink-0" />
            <span className="truncate">{customer.phone}</span>
          </div>
          <div className="flex items-center space-x-2">
            <FaEnvelope className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500 flex-shrink-0" />
            <span className="truncate">{customer.email}</span>
          </div>
          <div className="flex items-center space-x-2">
            <FaMapMarkerAlt className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500 flex-shrink-0" />
            <span className="truncate">{customer.address}</span>
          </div>
          <div className="flex items-center space-x-2">
            <FaIdCard className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500 flex-shrink-0" />
            <span className="truncate">{customer.nationalId}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
          <button
            onClick={() => handleEditCustomer(customer)}
            className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition duration-200 flex items-center justify-center gap-2 text-xs sm:text-sm"
          >
            <FaEdit className="w-3 h-3" />
            Edit
          </button>
          <button
            onClick={() => confirmDelete(customer)}
            disabled={deleteLoading === customer.id}
            className="flex-1 px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition duration-200 flex items-center justify-center gap-2 text-xs sm:text-sm disabled:opacity-50"
          >
            {deleteLoading === customer.id ? (
              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
            ) : (
              <FaTrash className="w-3 h-3" />
            )}
            Delete
          </button>
        </div>
      </div>
    </div>
  );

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
          className={`px-2 py-1 sm:px-3 sm:py-2 rounded-md text-xs sm:text-sm font-medium transition flex items-center gap-1 ${
            currentPage === 1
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
          className={`px-2 py-1 sm:px-3 sm:py-2 rounded-md text-xs sm:text-sm font-medium transition flex items-center gap-1 ${
            currentPage === totalPages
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
          Customer Details
        </h1>
        <div className="flex items-center justify-center h-48 sm:h-64">
          <div className="text-base sm:text-lg text-gray-500">Loading customers...</div>
        </div>
      </div>
    );
  }

  if (error && customers.length === 0) {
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
          Customer Details
        </h1>
        <div className="flex items-center justify-center h-48 sm:h-64">
          <div className="text-base sm:text-lg text-red-500">{error}</div>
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

      {/* Add/Edit Modal */}
      {showAddEditModal && (
        <AddEditModal
          isEditing={isEditing}
          formData={formData}
          formLoading={formLoading}
          onInputChange={handleInputChange}
          onSubmit={handleFormSubmit}
          onClose={closeAddEditModal}
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
        <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-[#2C3930]">
          Customer Details
        </h1>
        <div className="flex gap-2 sm:gap-3">
          <button
            onClick={handleAddCustomer}
            className="bg-green-600 text-white px-3 py-2 sm:px-4 sm:py-2 rounded-md hover:bg-green-700 transition duration-200 font-medium flex items-center gap-1 sm:gap-2 text-sm sm:text-base"
          >
            <FaPlus className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Add Customer</span>
            <span className="sm:hidden">Add</span>
          </button>
          <button
            onClick={fetchCustomers}
            className="bg-[#A27B5C] text-white px-3 py-2 sm:px-4 sm:py-2 rounded-md hover:bg-[#8B6A47] transition duration-200 font-medium flex items-center gap-1 sm:gap-2 text-sm sm:text-base"
          >
            <FaSyncAlt className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Refresh</span>
            <span className="sm:hidden">Refresh</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
        <div className="bg-[#A27B5C] text-white rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm lg:text-lg font-semibold">Total Customers</p>
              <p className="text-lg sm:text-2xl lg:text-3xl font-bold">{customers.length}</p>
            </div>
            <FaUsers className="text-xl sm:text-3xl lg:text-4xl opacity-70" />
          </div>
        </div>
        <div className="bg-[#3F4F44] text-white rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm lg:text-lg font-semibold">Nationalities</p>
              <p className="text-lg sm:text-2xl lg:text-3xl font-bold">{uniqueNationalities.length}</p>
            </div>
            <FaGlobe className="text-xl sm:text-3xl lg:text-4xl opacity-70" />
          </div>
        </div>
        <div className="bg-[#2C3930] text-[#DCD7C9] rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-sm lg:text-lg font-semibold">Filtered Results</p>
              <p className="text-lg sm:text-2xl lg:text-3xl font-bold">{filteredCustomers.length}</p>
            </div>
            <FaUser className="text-xl sm:text-3xl lg:text-4xl opacity-70" />
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-3 py-2 sm:px-4 sm:py-3 rounded mb-4 text-sm">
          {error} - Showing fallback data
        </div>
      )}

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-2 sm:p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm sm:text-base"
          />
        </div>
        <div className="sm:w-48">
          <select
            value={nationalityFilter}
            onChange={(e) => setNationalityFilter(e.target.value)}
            className="w-full p-2 sm:p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm sm:text-base"
          >
            <option value="all">All Nationalities</option>
            {uniqueNationalities.map(nationality => (
              <option key={nationality} value={nationality}>
                {nationality}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Pagination Info */}
      {filteredCustomers.length > 0 && (
        <div className="text-xs sm:text-sm text-gray-600 bg-gray-50 p-2 sm:p-3 rounded-md">
          Showing {indexOfFirstCustomer + 1} to {Math.min(indexOfLastCustomer, filteredCustomers.length)} of {filteredCustomers.length} customers
          (Page {currentPage} of {totalPages})
        </div>
      )}

      {/* Customer Cards - Mobile First, Table on Desktop */}
      <div className="block lg:hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          {currentCustomers.map(customer => (
            <CustomerCard key={customer.id} customer={customer} />
          ))}
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden lg:block">
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white shadow-xl rounded-lg overflow-hidden">
            <thead>
              <tr className="bg-[#DCD7C9] text-[#2C3930] text-left uppercase tracking-wide">
                <th className="px-4 py-3 text-xs font-medium">ID</th>
                <th className="px-4 py-3 text-xs font-medium">First Name</th>
                <th className="px-4 py-3 text-xs font-medium">Last Name</th>
                <th className="px-4 py-3 text-xs font-medium">Nationality</th>
                <th className="px-4 py-3 text-xs font-medium">Phone</th>
                <th className="px-4 py-3 text-xs font-medium">Address</th>
                <th className="px-4 py-3 text-xs font-medium">Email</th>
                <th className="px-4 py-3 text-xs font-medium">National ID</th>
                <th className="px-4 py-3 text-xs font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="text-[#2C3930]">
              {currentCustomers.length > 0 ? (
                currentCustomers.map((c) => (
                  <tr
                    key={c.id}
                    className="border-t hover:bg-[#f5f1eb] transition duration-150"
                  >
                    <td className="px-4 py-3 font-medium text-sm">{c.id}</td>
                    <td className="px-4 py-3 text-sm">{c.fname || c.firstName || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm">{c.lname || c.lastName || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {c.nationality || 'N/A'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">{c.phone || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm max-w-xs truncate">{c.address || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm max-w-xs truncate">{c.email || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm">{c.nationalId || c.nic || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditCustomer(c)}
                          className="p-1 text-blue-600 hover:text-blue-800 transition duration-200"
                          title="Edit Customer"
                        >
                          <FaEdit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => confirmDelete(c)}
                          disabled={deleteLoading === c.id}
                          className="p-1 text-red-600 hover:text-red-800 transition duration-200 disabled:opacity-50"
                          title="Delete Customer"
                        >
                          {deleteLoading === c.id ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                          ) : (
                            <FaTrash className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="px-4 py-8 text-center text-gray-500">
                    No customers found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* No Results Message */}
      {filteredCustomers.length === 0 && !loading && (
        <div className="text-center py-8 sm:py-12">
          <div className="flex flex-col items-center space-y-4">
            <FaUser className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400" />
            <p className="text-gray-500 text-base sm:text-lg">No customers found matching your criteria.</p>
            <button
              onClick={() => {
                setSearchTerm("");
                setNationalityFilter("all");
              }}
              className="text-[#A27B5C] hover:text-[#8B6A47] font-medium text-sm"
            >
              Clear filters
            </button>
          </div>
        </div>
      )}

      {/* Pagination */}
      {filteredCustomers.length > 0 && totalPages > 1 && (
        <Pagination />
      )}
    </div>
  );
}