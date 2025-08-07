'use client';
import React, { useState, useEffect } from "react";
import { getAllEmployees, employeeRegister, updateEmployee, deleteEmployee } from "@/services/EmployeeService";
import { FaPlus, FaEdit, FaTrash, FaUser, FaBed, FaUsers, FaEye, FaEyeSlash } from 'react-icons/fa';
import { toast, ToastContainer } from 'react-toastify';
import Swal from 'sweetalert2';
import 'react-toastify/dist/ReactToastify.css';

export default function EmployeePage() {
    const [employees, setEmployees] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [employeesPerPage] = useState(9); // Changed to 9 cards per page
    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        username: "",
        password: "",
        name: "",
        age: "",
        telephone: "",
        nic: "",
        address: "",
        role: ""
    });

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            setLoading(true);
            const response = await getAllEmployees();
            setEmployees(response.data || []);
        } catch (error) {
            console.error('Error fetching employees:', error);
            
            let errorMessage = 'Failed to load employees';
            
            if (error.response) {
                const { status, data } = error.response;
                
                switch (status) {
                    case 401:
                        errorMessage = 'Unauthorized access. Please login again.';
                        break;
                    case 403:
                        errorMessage = 'You do not have permission to view employees.';
                        break;
                    case 404:
                        errorMessage = 'Employee service not found.';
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
            
            // Mock data for development
            setEmployees([
                {
                    id: 1,
                    username: "recep1",
                    name: "John Receptionist",
                    age: 28,
                    telephone: "0771234567",
                    nic: "199012345678",
                    address: "Colombo",
                    role: "receptionist"
                },
                {
                    id: 2,
                    username: "roomboy1",
                    name: "Mike Roomboy",
                    age: 25,
                    telephone: "0777654321",
                    nic: "199812345678",
                    address: "Kandy",
                    role: "roomboy"
                },
                {
                    id: 3,
                    username: "recep2",
                    name: "Sarah Reception",
                    age: 26,
                    telephone: "0712345678",
                    nic: "199712345678",
                    address: "Galle",
                    role: "receptionist"
                },
                {
                    id: 4,
                    username: "roomboy2",
                    name: "David Room Service",
                    age: 23,
                    telephone: "0723456789",
                    nic: "200012345678",
                    address: "Matara",
                    role: "roomboy"
                },
                {
                    id: 5,
                    username: "recep3",
                    name: "Emily Front Desk",
                    age: 29,
                    telephone: "0734567890",
                    nic: "199412345678",
                    address: "Negombo",
                    role: "receptionist"
                },
                {
                    id: 6,
                    username: "roomboy3",
                    name: "James Housekeeping",
                    age: 27,
                    telephone: "0745678901",
                    nic: "199612345678",
                    address: "Kurunegala",
                    role: "roomboy"
                },
                {
                    id: 7,
                    username: "recep4",
                    name: "Lisa Customer Service",
                    age: 24,
                    telephone: "0756789012",
                    nic: "199912345678",
                    address: "Anuradhapura",
                    role: "receptionist"
                },
                {
                    id: 8,
                    username: "roomboy4",
                    name: "Mark Room Care",
                    age: 30,
                    telephone: "0767890123",
                    nic: "199312345678",
                    address: "Polonnaruwa",
                    role: "roomboy"
                },
                {
                    id: 9,
                    username: "recep5",
                    name: "Anna Reception Manager",
                    age: 32,
                    telephone: "0778901234",
                    nic: "199112345678",
                    address: "Ratnapura",
                    role: "receptionist"
                },
                {
                    id: 10,
                    username: "roomboy5",
                    name: "Tom Maintenance",
                    age: 28,
                    telephone: "0789012345",
                    nic: "199512345678",
                    address: "Badulla",
                    role: "roomboy"
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleAddEmployee = () => {
        setEditingEmployee(null);
        setFormData({
            username: "",
            password: "",
            name: "",
            age: "",
            telephone: "",
            nic: "",
            address: "",
            role: ""
        });
        setError("");
        setIsModalOpen(true);
    };

    const handleEditEmployee = (employee) => {
        setEditingEmployee(employee);
        setFormData({
            username: employee.username,
            password: "",
            name: employee.name,
            age: employee.age.toString(),
            telephone: employee.telephone,
            nic: employee.nic,
            address: employee.address,
            role: employee.role
        });
        setError("");
        setIsModalOpen(true);
    };

    const handleDeleteEmployee = async (employee) => {
        const result = await Swal.fire({
            title: 'Delete Employee?',
            html: `
                <div class="text-left">
                    <p class="mb-2">Are you sure you want to delete this employee?</p>
                    <div class="bg-gray-100 p-3 rounded-lg">
                        <p><strong>Name:</strong> ${employee.name}</p>
                        <p><strong>Username:</strong> @${employee.username}</p>
                        <p><strong>Role:</strong> ${employee.role}</p>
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
                    text: 'Please wait while we delete the employee.',
                    allowOutsideClick: false,
                    allowEscapeKey: false,
                    showConfirmButton: false,
                    didOpen: () => {
                        Swal.showLoading();
                    }
                });

                await deleteEmployee(employee.id);
                
                // Remove from local state after successful deletion
                setEmployees(prevEmployees => prevEmployees.filter(emp => emp.id !== employee.id));
                
                Swal.fire({
                    title: 'Deleted!',
                    text: `${employee.name} has been deleted successfully.`,
                    icon: 'success',
                    confirmButtonColor: '#A27B5C',
                    customClass: {
                        popup: 'rounded-xl',
                        title: 'text-xl font-bold text-gray-800',
                        confirmButton: 'px-6 py-2 rounded-lg font-medium'
                    },
                    buttonsStyling: false
                });
                
                toast.success('Employee deleted successfully!');
            } catch (error) {
                console.error('Error deleting employee:', error);
                
                let errorMessage = 'Failed to delete employee';
                
                if (error.response) {
                    const { status, data } = error.response;
                    
                    switch (status) {
                        case 401:
                            errorMessage = 'Unauthorized. Please login again.';
                            break;
                        case 403:
                            errorMessage = 'You do not have permission to delete employees.';
                            break;
                        case 404:
                            errorMessage = 'Employee not found.';
                            break;
                        case 409:
                            errorMessage = 'Cannot delete employee. They may have active bookings.';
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
        }
        
        // Password validation
        if (!editingEmployee && !formData.password.trim()) {
            errors.push("Password is required");
        } else if (formData.password && formData.password.length < 6) {
            errors.push("Password must be at least 6 characters long");
        }
        
        // Name validation
        if (!formData.name.trim()) {
            errors.push("Name is required");
        }
        
        // Age validation
        if (!formData.age || formData.age < 18 || formData.age > 65) {
            errors.push("Age must be between 18 and 65");
        }
        
        // Telephone validation
        if (!formData.telephone.trim()) {
            errors.push("Telephone is required");
        } else if (!/^0[0-9]{9}$/.test(formData.telephone)) {
            errors.push("Invalid telephone format (e.g., 0771234567)");
        }
        
        // NIC validation
        if (!formData.nic.trim()) {
            errors.push("NIC is required");
        } else if (!/^[0-9]{9}[vVxX]$|^[0-9]{12}$/.test(formData.nic)) {
            errors.push("Invalid NIC format");
        }
        
        // Address validation
        if (!formData.address.trim()) {
            errors.push("Address is required");
        }
        
        // Role validation
        if (!formData.role.trim()) {
            errors.push("Role is required");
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
            username: formData.username.trim(),
            name: formData.name.trim(),
            age: parseInt(formData.age),
            telephone: formData.telephone.trim(),
            nic: formData.nic.trim(),
            address: formData.address.trim(),
            role: formData.role.trim()
        };

        // Only include password if it's provided
        if (formData.password.trim()) {
            submitData.password = formData.password.trim();
        }

        try {
            if (editingEmployee) {
                await updateEmployee(editingEmployee.id, submitData);
                toast.success('Employee updated successfully!');
                
                // Update local state
                setEmployees(prevEmployees => 
                    prevEmployees.map(emp => 
                        emp.id === editingEmployee.id 
                            ? { ...emp, ...submitData }
                            : emp
                    )
                );
            } else {
                await employeeRegister(submitData);
                toast.success('Employee added successfully!');
                await fetchEmployees();
            }
            
            setIsModalOpen(false);
        } catch (error) {
            console.error('Error saving employee:', error);
            
            let errorMessage = `Failed to ${editingEmployee ? 'update' : 'add'} employee`;
            
            if (error.response) {
                const { status, data } = error.response;
                
                switch (status) {
                    case 400:
                        if (data?.errors) {
                            const validationErrors = Object.values(data.errors).flat();
                            errorMessage = validationErrors.join(', ');
                        } else if (data?.message) {
                            errorMessage = data.message;
                        } else {
                            errorMessage = 'Invalid data provided. Please check all fields.';
                        }
                        break;
                    case 401:
                        errorMessage = 'Unauthorized. Please login again.';
                        break;
                    case 403:
                        errorMessage = 'You do not have permission to manage employees.';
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

    const filteredEmployees = employees.filter(emp => {
        const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            emp.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            emp.telephone.includes(searchTerm);
        const matchesRole = roleFilter === "all" || emp.role === roleFilter;
        return matchesSearch && matchesRole;
    });

    const indexOfLastEmployee = currentPage * employeesPerPage;
    const indexOfFirstEmployee = indexOfLastEmployee - employeesPerPage;
    const currentEmployees = filteredEmployees.slice(indexOfFirstEmployee, indexOfLastEmployee);
    const totalPages = Math.ceil(filteredEmployees.length / employeesPerPage);

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    const EmployeeCard = ({ employee }) => (
        <div className="bg-white rounded-lg sm:rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition duration-300 relative group">
            <div className="p-3 sm:p-4 lg:p-6">
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                    <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-gradient-to-br from-[#A27B5C] to-[#8B6A47] rounded-full flex items-center justify-center flex-shrink-0">
                            {employee.role === 'receptionist' ? (
                                <FaUser className="text-white text-sm sm:text-base lg:text-xl" />
                            ) : (
                                <FaBed className="text-white text-sm sm:text-base lg:text-xl" />
                            )}
                        </div>
                        <div className="min-w-0">
                            <h3 className="text-sm sm:text-base lg:text-lg font-semibold text-[#2C3930] truncate">
                                {employee.name}
                            </h3>
                            <p className="text-xs sm:text-sm text-gray-600 truncate">
                                @{employee.username}
                            </p>
                        </div>
                    </div>
                    <span className={`px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs font-medium flex-shrink-0 ${
                        employee.role === 'receptionist' 
                            ? 'bg-blue-100 text-blue-800' 
                            : 'bg-green-100 text-green-800'
                    }`}>
                        {employee.role}
                    </span>
                </div>
                
                <div className="space-y-1 sm:space-y-2 text-xs sm:text-sm text-[#2C3930]">
                    <p><span className="font-medium">Age:</span> {employee.age}</p>
                    <p><span className="font-medium">Phone:</span> {employee.telephone}</p>
                    <p className="truncate"><span className="font-medium">NIC:</span> {employee.nic}</p>
                    <p className="truncate"><span className="font-medium">Address:</span> {employee.address}</p>
                </div>

                <div className="flex space-x-2 mt-3 sm:mt-4">
                    <button
                        onClick={() => handleEditEmployee(employee)}
                        className="flex-1 bg-[#A27B5C] text-white px-2 py-1.5 sm:px-3 sm:py-2 rounded-md hover:bg-[#8B6A47] transition duration-200 font-medium text-xs sm:text-sm flex items-center justify-center gap-1 sm:gap-2"
                    >
                        <FaEdit className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                        <span className="hidden sm:inline">Edit</span>
                    </button>
                    <button
                        onClick={() => handleDeleteEmployee(employee)}
                        className="flex-1 bg-red-500 text-white px-2 py-1.5 sm:px-3 sm:py-2 rounded-md hover:bg-red-600 transition duration-200 font-medium text-xs sm:text-sm flex items-center justify-center gap-1 sm:gap-2"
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
                        Employee Management
                    </h1>
                    <p className="text-gray-600 mt-1 text-sm sm:text-base">Manage hotel employees</p>
                </div>
                <button
                    onClick={handleAddEmployee}
                    className="bg-[#A27B5C] text-white px-3 py-2 sm:px-4 sm:py-2 rounded-md hover:bg-[#8B6A47] transition duration-200 font-medium flex items-center gap-1 sm:gap-2 text-sm sm:text-base"
                >
                    <FaPlus className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">Add Employee</span>
                    <span className="sm:hidden">Add</span>
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
                <div className="bg-gradient-to-br from-[#A27B5C] to-[#8B6A47] text-white rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs sm:text-sm lg:text-lg font-semibold">Total Employees</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold">{employees.length}</p>
                        </div>
                        <FaUsers className="text-xl sm:text-3xl lg:text-4xl opacity-70" />
                    </div>
                </div>
                <div className="bg-gradient-to-br from-[#3F4F44] to-[#2C3930] text-white rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs sm:text-sm lg:text-lg font-semibold">Receptionists</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold">
                                {employees.filter(emp => emp.role === 'receptionist').length}
                            </p>
                        </div>
                        <FaUser className="text-xl sm:text-3xl lg:text-4xl opacity-70" />
                    </div>
                </div>
                <div className="bg-gradient-to-br from-[#2C3930] to-[#1F2B23] text-[#DCD7C9] rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs sm:text-sm lg:text-lg font-semibold">Room Boys</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold">
                                {employees.filter(emp => emp.role === 'roomboy').length}
                            </p>
                        </div>
                        <FaBed className="text-xl sm:text-3xl lg:text-4xl opacity-70" />
                    </div>
                </div>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <div className="flex-1">
                    <input
                        type="text"
                        placeholder="Search by name, username, or phone..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full p-2 sm:p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm sm:text-base"
                    />
                </div>
                <div className="sm:w-48">
                    <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        className="w-full p-2 sm:p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm sm:text-base"
                    >
                        <option value="all">All Roles</option>
                        <option value="receptionist">Receptionist</option>
                        <option value="roomboy">Room Boy</option>
                    </select>
                </div>
            </div>

            {/* Pagination Info */}
            {filteredEmployees.length > 0 && (
                <div className="text-xs sm:text-sm text-gray-600 bg-gray-50 p-2 sm:p-3 rounded-md">
                    Showing {indexOfFirstEmployee + 1} to {Math.min(indexOfLastEmployee, filteredEmployees.length)} of {filteredEmployees.length} employees
                    (Page {currentPage} of {totalPages})
                </div>
            )}

            {/* Employee Grid */}
            {loading ? (
                <div className="flex items-center justify-center h-48 sm:h-64">
                    <div className="text-base sm:text-lg text-gray-500">Loading employees...</div>
                </div>
            ) : (
                <>
                    {filteredEmployees.length === 0 ? (
                        <div className="text-center py-8 sm:py-12">
                            <div className="flex flex-col items-center space-y-4">
                                <FaUsers className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400" />
                                <p className="text-gray-500 text-base sm:text-lg">No employees found matching your search.</p>
                                <button
                                    onClick={() => {
                                        setSearchTerm("");
                                        setRoleFilter("all");
                                    }}
                                    className="text-[#A27B5C] hover:text-[#8B6A47] font-medium text-sm"
                                >
                                    Clear filters
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                            {currentEmployees.map(employee => (
                                <EmployeeCard key={employee.id} employee={employee} />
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
                            {editingEmployee ? 'Edit Employee' : 'Add New Employee'}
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
                                    placeholder="e.g., recep9"
                                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-[#2C3930] mb-1">
                                    Password {editingEmployee ? '(Leave blank to keep current)' : '*'}
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        required={!editingEmployee}
                                        disabled={loading}
                                        placeholder={editingEmployee ? "Leave blank to keep current password" : "Enter password"}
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

                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-[#2C3930] mb-1">
                                    Full Name *
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    required
                                    disabled={loading}
                                    placeholder="e.g., Reception Guy2"
                                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-[#2C3930] mb-1">
                                    Age *
                                </label>
                                <input
                                    type="number"
                                    name="age"
                                    value={formData.age}
                                    onChange={handleInputChange}
                                    required
                                    disabled={loading}
                                    min="18"
                                    max="65"
                                    placeholder="e.g., 28"
                                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-[#2C3930] mb-1">
                                    Telephone *
                                </label>
                                <input
                                    type="tel"
                                    name="telephone"
                                    value={formData.telephone}
                                    onChange={handleInputChange}
                                    required
                                    disabled={loading}
                                    placeholder="e.g., 0711274567"
                                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-[#2C3930] mb-1">
                                    NIC *
                                </label>
                                <input
                                    type="text"
                                    name="nic"
                                    value={formData.nic}
                                    onChange={handleInputChange}
                                    required
                                    disabled={loading}
                                    placeholder="e.g., 200012345678"
                                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-[#2C3930] mb-1">
                                    Address *
                                </label>
                                <input
                                    type="text"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleInputChange}
                                    required
                                    disabled={loading}
                                    placeholder="e.g., Colombo"
                                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-[#2C3930] mb-1">
                                    Role *
                                </label>
                                <select
                                    name="role"
                                    value={formData.role}
                                    onChange={handleInputChange}
                                    required
                                    disabled={loading}
                                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm"
                                >
                                    <option value="">Select Role</option>
                                    <option value="receptionist">Receptionist</option>
                                    <option value="roomboy">Room Boy</option>
                                </select>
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
                                        ? (editingEmployee ? 'Updating...' : 'Adding...')
                                        : (editingEmployee ? 'Update Employee' : 'Add Employee')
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