'use client';
import React, { useState, useEffect } from "react";
import { getAllAdmins, adminRegister, deleteAdmin, updateAdmin } from "@/services/AdminService";
import { FaPlus, FaEdit, FaTrash, FaUserShield, FaUsers, FaEye, FaEyeSlash } from 'react-icons/fa';
import { toast, ToastContainer } from 'react-toastify';
import Swal from 'sweetalert2';
import 'react-toastify/dist/ReactToastify.css';

export default function AdminPage() {
    const [admins, setAdmins] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAdmin, setEditingAdmin] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [adminsPerPage] = useState(8);
    const [searchTerm, setSearchTerm] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        username: "",
        password: ""
    });

    useEffect(() => {
        fetchAdmins();
    }, []);

    const fetchAdmins = async () => {
        try {
            setLoading(true);
            const response = await getAllAdmins();
            setAdmins(response.data || []);
        } catch (error) {
            console.error('Error fetching admins:', error);
            
            let errorMessage = 'Failed to load admins';
            
            if (error.response) {
                const { status, data } = error.response;
                
                switch (status) {
                    case 401:
                        errorMessage = 'Unauthorized access. Please login again.';
                        break;
                    case 403:
                        errorMessage = 'You do not have permission to view admins.';
                        break;
                    case 404:
                        errorMessage = 'Admin service not found.';
                        break;
                    case 500:
                        errorMessage = 'Server error. Please try again later.';
                        break;
                    default:
                        errorMessage = data?.message || data?.error || `Error: ${status}`;
                }
            } else if (error.request) {
                errorMessage = 'Network error. Please check your connection.';
            } else {
                errorMessage = error.message || 'An unexpected error occurred';
            }
            
            toast.error(errorMessage);
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleAddAdmin = () => {
        setEditingAdmin(null);
        setFormData({
            username: "",
            password: ""
        });
        setError("");
        setIsModalOpen(true);
    };

    const handleEditAdmin = (admin) => {
        setEditingAdmin(admin);
        setFormData({
            username: admin.username || "",
            password: ""
        });
        setError("");
        setIsModalOpen(true);
    };

    const handleDeleteAdmin = async (admin) => {
        // Check if trying to delete the main admin
        if (admin.aid === 1) {
            Swal.fire({
                title: 'Cannot Delete Main Admin',
                text: 'The main admin cannot be deleted as they are essential for system operations.',
                icon: 'warning',
                confirmButtonColor: '#A27B5C',
                customClass: {
                    popup: 'rounded-xl',
                    title: 'text-xl font-bold text-gray-800',
                    confirmButton: 'px-6 py-2 rounded-lg font-medium'
                },
                buttonsStyling: false
            });
            return;
        }

        const result = await Swal.fire({
            title: 'Delete Admin?',
            html: `
                <div class="text-left">
                    <p class="mb-2">Are you sure you want to delete this admin?</p>
                    <div class="bg-gray-100 p-3 rounded-lg">
                        <p><strong>Username:</strong> @${admin.username}</p>
                        <p><strong>ID:</strong> ${admin.aid}</p>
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
                    text: 'Please wait while we delete the admin.',
                    allowOutsideClick: false,
                    allowEscapeKey: false,
                    showConfirmButton: false,
                    didOpen: () => {
                        Swal.showLoading();
                    }
                });

                // Use the deleteAdmin function from AdminService
                await deleteAdmin(admin.aid);
                
                // Remove from local state after successful deletion
                setAdmins(prevAdmins => prevAdmins.filter(a => a.aid !== admin.aid));
                
                Swal.fire({
                    title: 'Deleted!',
                    text: `Admin @${admin.username} has been deleted successfully.`,
                    icon: 'success',
                    confirmButtonColor: '#A27B5C',
                    customClass: {
                        popup: 'rounded-xl',
                        title: 'text-xl font-bold text-gray-800',
                        confirmButton: 'px-6 py-2 rounded-lg font-medium'
                    },
                    buttonsStyling: false
                });
                
                toast.success('Admin deleted successfully!');
            } catch (error) {
                console.error('Error deleting admin:', error);
                
                let errorMessage = 'Failed to delete admin';
                
                if (error.response) {
                    const { status, data } = error.response;
                    
                    switch (status) {
                        case 400:
                            if (data?.message?.includes('main admin') || data?.message?.includes('cannot be deleted')) {
                                errorMessage = 'Cannot delete the main admin. They are essential for system operations.';
                            } else {
                                errorMessage = data?.message || 'Invalid request. Please try again.';
                            }
                            break;
                        case 401:
                            errorMessage = 'Unauthorized. Please login again.';
                            break;
                        case 403:
                            errorMessage = 'You do not have permission to delete admins.';
                            break;
                        case 404:
                            errorMessage = 'Admin not found or has already been deleted.';
                            break;
                        case 409:
                            errorMessage = 'Cannot delete admin. They may have active sessions or dependencies.';
                            break;
                        case 500:
                            errorMessage = 'Server error. Please try again later.';
                            break;
                        default:
                            errorMessage = data?.message || data?.error || `Error: ${status}`;
                    }
                } else if (error.request) {
                    errorMessage = 'Network error. Please check your connection.';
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

    const validateForm = () => {
        const errors = [];
        
        // Username validation
        if (!formData.username.trim()) {
            errors.push("Username is required");
        } else if (formData.username.length < 3) {
            errors.push("Username must be at least 3 characters long");
        } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
            errors.push("Username can only contain letters, numbers, and underscores");
        }
        
        // Password validation
        if (!editingAdmin && !formData.password.trim()) {
            errors.push("Password is required");
        } else if (formData.password && formData.password.length < 6) {
            errors.push("Password must be at least 6 characters long");
        }
        
        return errors;
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        
        if (error) {
            setError("");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        // Validate form
        const validationErrors = validateForm();
        if (validationErrors.length > 0) {
            setError(validationErrors[0]);
            setLoading(false);
            return;
        }

        const submitData = {
            username: formData.username.trim()
        };

        // Only include password if it's provided
        if (formData.password.trim()) {
            submitData.password = formData.password.trim();
        }

        try {
            if (editingAdmin) {
                await updateAdmin(editingAdmin.aid, submitData);
                toast.success('Admin updated successfully!');
                
                // Update local state
                setAdmins(prevAdmins => 
                    prevAdmins.map(admin => 
                        admin.aid === editingAdmin.aid 
                            ? { ...admin, username: submitData.username }
                            : admin
                    )
                );
            } else {
                await adminRegister(submitData);
                toast.success('Admin added successfully!');
                await fetchAdmins();
            }
            
            setIsModalOpen(false);
        } catch (error) {
            console.error('Error saving admin:', error);
            
            let errorMessage = `Failed to ${editingAdmin ? 'update' : 'add'} admin`;
            
            if (error.response) {
                const { status, data } = error.response;
                
                switch (status) {
                    case 400:
                        if (data?.message) {
                            errorMessage = data.message;
                        } else {
                            errorMessage = 'Invalid data provided. Please check all fields.';
                        }
                        break;
                    case 401:
                        errorMessage = 'Unauthorized. Please login again.';
                        break;
                    case 403:
                        errorMessage = 'You do not have permission to manage admins.';
                        break;
                    case 409:
                        errorMessage = 'Username already exists. Please choose a different username.';
                        break;
                    case 422:
                        errorMessage = 'Validation failed. Please check your input.';
                        break;
                    case 500:
                        errorMessage = 'Server error. Please try again later.';
                        break;
                    default:
                        errorMessage = data?.message || data?.error || `Error: ${status}`;
                }
            } else if (error.request) {
                errorMessage = 'Network error. Please check your connection.';
            } else {
                errorMessage = error.message || 'An unexpected error occurred';
            }
            
            setError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const filteredAdmins = admins.filter(admin => {
        return (
            admin.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            admin.aid?.toString().includes(searchTerm)
        );
    });

    const indexOfLastAdmin = currentPage * adminsPerPage;
    const indexOfFirstAdmin = indexOfLastAdmin - adminsPerPage;
    const currentAdmins = filteredAdmins.slice(indexOfFirstAdmin, indexOfLastAdmin);
    const totalPages = Math.ceil(filteredAdmins.length / adminsPerPage);

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    const AdminCard = ({ admin }) => (
        <div className="bg-white rounded-lg sm:rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition duration-300 relative group">

            
            <div className="p-3 sm:p-4 lg:p-6">
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                    <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
                        <div className={`w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                            admin.aid === 1 
                                ? 'bg-gradient-to-br from-yellow-500 to-yellow-600' 
                                : 'bg-gradient-to-br from-[#A27B5C] to-[#8B6A47]'
                        }`}>
                            <FaUserShield className="text-white text-sm sm:text-base lg:text-xl" />
                        </div>
                        <div className="min-w-0">
                            <h3 className="text-sm sm:text-base lg:text-lg font-semibold text-[#2C3930] truncate">
                                @{admin.username}
                            </h3>
                            <p className="text-xs sm:text-sm text-gray-600 truncate">
                                ID: {admin.aid}
                            </p>
                        </div>
                    </div>
                    <span className={`px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs font-medium flex-shrink-0 ${
                        admin.aid === 1 
                            ? 'bg-yellow-100 text-yellow-800' 
                            : 'bg-purple-100 text-purple-800'
                    }`}>
                        {admin.aid === 1 ? 'Main Admin' : 'Admin'}
                    </span>
                </div>
                
                <div className="space-y-1 sm:space-y-2 text-xs sm:text-sm text-[#2C3930]">
                    <p><span className="font-medium">Username:</span> @{admin.username}</p>
                    <p><span className="font-medium">Status:</span> <span className="text-green-600">Active</span></p>
                    {admin.aid === 1 && (
                        <p><span className="font-medium">Role:</span> <span className="text-yellow-600 font-semibold">Main Administrator</span></p>
                    )}
                </div>

                <div className="flex space-x-2 mt-3 sm:mt-4">
                    <button
                        onClick={() => handleEditAdmin(admin)}
                        className="flex-1 bg-[#A27B5C] text-white px-2 py-1.5 sm:px-3 sm:py-2 rounded-md hover:bg-[#8B6A47] transition duration-200 font-medium text-xs sm:text-sm flex items-center justify-center gap-1 sm:gap-2"
                    >
                        <FaEdit className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                        <span className="hidden sm:inline">Edit</span>
                    </button>
                    <button
                        onClick={() => handleDeleteAdmin(admin)}
                        disabled={admin.aid === 1}
                        className={`flex-1 px-2 py-1.5 sm:px-3 sm:py-2 rounded-md transition duration-200 font-medium text-xs sm:text-sm flex items-center justify-center gap-1 sm:gap-2 ${
                            admin.aid === 1 
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                                : 'bg-red-500 text-white hover:bg-red-600'
                        }`}
                        title={admin.aid === 1 ? 'Main admin cannot be deleted' : 'Delete admin'}
                    >
                        <FaTrash className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                        <span className="hidden sm:inline">Delete</span>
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
                        Admin Management
                    </h1>
                    <p className="text-gray-600 mt-1 text-sm sm:text-base">Manage system administrators</p>
                </div>
                <button
                    onClick={handleAddAdmin}
                    className="bg-[#A27B5C] text-white px-3 py-2 sm:px-4 sm:py-2 rounded-md hover:bg-[#8B6A47] transition duration-200 font-medium flex items-center gap-1 sm:gap-2 text-sm sm:text-base"
                >
                    <FaPlus className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">Add Admin</span>
                    <span className="sm:hidden">Add</span>
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
                <div className="bg-gradient-to-br from-[#A27B5C] to-[#8B6A47] text-white rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs sm:text-sm lg:text-lg font-semibold">Total Admins</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold">{admins.length}</p>
                        </div>
                        <FaUsers className="text-xl sm:text-3xl lg:text-4xl opacity-70" />
                    </div>
                </div>
                <div className="bg-gradient-to-br from-[#2C3930] to-[#1F2B23] text-[#DCD7C9] rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs sm:text-sm lg:text-lg font-semibold">Active Admins</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold">{filteredAdmins.length}</p>
                        </div>
                        <FaUserShield className="text-xl sm:text-3xl lg:text-4xl opacity-70" />
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <div className="flex-1">
                    <input
                        type="text"
                        placeholder="Search by username or ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full p-2 sm:p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm sm:text-base"
                    />
                </div>
            </div>

            {/* Pagination Info */}
            {filteredAdmins.length > 0 && (
                <div className="text-xs sm:text-sm text-gray-600 bg-gray-50 p-2 sm:p-3 rounded-md">
                    Showing {indexOfFirstAdmin + 1} to {Math.min(indexOfLastAdmin, filteredAdmins.length)} of {filteredAdmins.length} admins
                    (Page {currentPage} of {totalPages})
                </div>
            )}

            {/* Admin Grid */}
            {loading ? (
                <div className="flex items-center justify-center h-48 sm:h-64">
                    <div className="text-base sm:text-lg text-gray-500">Loading admins...</div>
                </div>
            ) : (
                <>
                    {filteredAdmins.length === 0 ? (
                        <div className="text-center py-8 sm:py-12">
                            <div className="flex flex-col items-center space-y-4">
                                <FaUserShield className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400" />
                                <p className="text-gray-500 text-base sm:text-lg">No admins found matching your search.</p>
                                <button
                                    onClick={() => setSearchTerm("")}
                                    className="text-[#A27B5C] hover:text-[#8B6A47] font-medium text-sm"
                                >
                                    Clear search
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                            {currentAdmins.map(admin => (
                                <AdminCard key={admin.aid} admin={admin} />
                            ))}
                        </div>
                    )}

                    {totalPages > 1 && (
                        <Pagination />
                    )}
                </>
            )}

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4">
                    <div className="bg-white rounded-lg p-4 sm:p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                        <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-[#2C3930] mb-4">
                            {editingAdmin ? 'Edit Admin' : 'Add New Admin'}
                        </h2>

                        {error && (
                            <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 sm:px-4 sm:py-3 rounded mb-4 text-sm">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-[#2C3930] mb-1">
                                    Username *
                                </label>
                                <input
                                    type="text"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleInputChange}
                                    required
                                    disabled={loading}
                                    placeholder="e.g., admin123"
                                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-[#2C3930] mb-1">
                                    Password {editingAdmin ? '(Leave blank to keep current)' : '*'}
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        required={!editingAdmin}
                                        disabled={loading}
                                        placeholder={editingAdmin ? "Leave blank to keep current password" : "Enter password"}
                                        className="w-full p-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                                    </button>
                                </div>
                            </div>

                            <div className="flex space-x-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    disabled={loading}
                                    className="flex-1 px-3 py-2 sm:px-4 sm:py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition duration-200 disabled:opacity-50 text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className={`flex-1 px-3 py-2 sm:px-4 sm:py-2 rounded-md transition duration-200 text-sm ${
                                        loading
                                            ? "bg-gray-400 cursor-not-allowed"
                                            : "bg-[#A27B5C] hover:bg-[#8B6A47]"
                                    } text-white`}
                                >
                                    {loading
                                        ? (editingAdmin ? 'Updating...' : 'Adding...')
                                        : (editingAdmin ? 'Update Admin' : 'Add Admin')
                                    }
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}