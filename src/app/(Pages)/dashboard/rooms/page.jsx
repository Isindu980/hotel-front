'use client';
import React, { useState, useEffect, useRef, useCallback } from "react";
import { addRoom, updateRoom, getAllRooms, deleteRoom } from "@/services/RoomService";
import { useRouter } from 'next/navigation';
import { FaCalendarAlt, FaPlus, FaEdit, FaTrash, FaBed, FaHome, FaCrown, FaTimes, FaSave, FaImage, FaChevronLeft, FaChevronRight, FaEye } from "react-icons/fa";
import { toast, ToastContainer } from 'react-toastify';
import Swal from 'sweetalert2';
import 'react-toastify/dist/ReactToastify.css';

// Room Form Modal Component
const RoomFormModal = ({
    isOpen,
    onClose,
    editingRoom,
    formData,
    setFormData,
    loading,
    error,
    setError,
    onSubmit,
    fileInputRef,
    handleImageChange,
    handleAddImagesClick,
    removeImage,
    clearAllImages
}) => {
    const handleBackdropClick = useCallback((e) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    }, [onClose]);

    const handleInputChange = useCallback((e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        if (error) {
            setError("");
        }
    }, [setFormData, error, setError]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/50 flex items-center h-full justify-center z-50 p-4"
            onClick={handleBackdropClick}
        >
            <div
                className="bg-white rounded-lg sm:rounded-xl p-4 sm:p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-[#2C3930]">
                        {editingRoom ? 'Edit Room' : 'Add New Room'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 transition duration-200"
                        type="button"
                    >
                        <FaTimes className="w-5 h-5" />
                    </button>
                </div>

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 sm:px-4 sm:py-3 rounded mb-4 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={onSubmit} className="space-y-4">
                    {/* Room Type and Number */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                <FaHome className="inline w-3 h-3 mr-2" />
                                Room Type *
                            </label>
                            <select
                                name="roomType"
                                value={formData.roomType}
                                onChange={handleInputChange}
                                required
                                disabled={loading}
                                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900 bg-white"
                            >
                                <option value="">Select Room Type</option>
                                <option value="Standard">Standard</option>
                                <option value="Deluxe">Deluxe</option>
                                <option value="Suite">Suite</option>
                                <option value="Premium">Premium</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                <FaHome className="inline w-3 h-3 mr-2" />
                                Room Number *
                            </label>
                            <input
                                type="text"
                                name="roomNumber"
                                value={formData.roomNumber}
                                onChange={handleInputChange}
                                required
                                disabled={loading}
                                placeholder="e.g., D034"
                                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900 bg-white"
                            />
                        </div>
                    </div>

                    {/* Bed Type and Price */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                <FaBed className="inline w-3 h-3 mr-2" />
                                Bed Type *
                            </label>
                            <select
                                name="bedType"
                                value={formData.bedType}
                                onChange={handleInputChange}
                                required
                                disabled={loading}
                                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900 bg-white"
                            >
                                <option value="">Select Bed Type</option>
                                <option value="Single">Single</option>
                                <option value="Twin">Twin</option>
                                <option value="Queen">Queen</option>
                                <option value="King">King</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Price (LKR) *
                            </label>
                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleInputChange}
                                required
                                disabled={loading}
                                min="0"
                                step="100"
                                placeholder="e.g., 12000"
                                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] focus:border-[#A27B5C] text-gray-900 bg-white"
                            />
                        </div>
                    </div>

                    {/* Availability */}
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-md">
                        <input
                            type="checkbox"
                            name="available"
                            checked={formData.available}
                            onChange={handleInputChange}
                            disabled={loading}
                            className="w-4 h-4 text-[#A27B5C] focus:ring-[#A27B5C] border-gray-300 rounded"
                        />
                        <span className="text-sm font-medium text-gray-700">Room is available for booking</span>
                    </div>

                    {/* Room Images */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <FaImage className="inline w-3 h-3 mr-2" />
                            Room Images
                        </label>

                        <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={handleImageChange}
                            disabled={loading}
                            className="hidden"
                        />

                        <div className="flex gap-2 mb-3">
                            <button
                                type="button"
                                onClick={handleAddImagesClick}
                                disabled={loading}
                                className="bg-[#A27B5C] text-white px-4 py-2 rounded-md hover:bg-[#8B6A47] transition duration-200 font-medium text-sm disabled:opacity-50 flex items-center gap-2"
                            >
                                <FaImage className="w-4 h-4" />
                                Add Images
                            </button>

                            {formData.imagePath.length > 0 && (
                                <button
                                    type="button"
                                    onClick={clearAllImages}
                                    disabled={loading}
                                    className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition duration-200 font-medium text-sm disabled:opacity-50 flex items-center gap-2"
                                >
                                    <FaTrash className="w-4 h-4" />
                                    Clear All
                                </button>
                            )}
                        </div>

                        <p className="text-xs text-gray-500 mb-3">
                            Select multiple images to showcase the room. Images will be saved to /images/rooms/
                        </p>

                        {formData.imagePath && formData.imagePath.length > 0 && (
                            <div className="mt-3">
                                <p className="text-sm font-medium text-gray-700 mb-3">
                                    Selected Images ({formData.imagePath.length}):
                                </p>
                                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 max-h-40 overflow-y-auto p-3 border border-gray-200 rounded-md bg-gray-50">
                                    {Array.from(formData.imagePath).map((file, index) => (
                                        <div key={index} className="relative group">
                                            <img
                                                src={URL.createObjectURL(file)}
                                                alt={`Preview ${index + 1}`}
                                                className="w-full h-16 sm:h-20 object-cover rounded border-2 border-gray-200 hover:border-[#A27B5C] transition"
                                            />
                                            <div className="absolute -top-2 -right-2 bg-[#A27B5C] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                                                {index + 1}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeImage(index)}
                                                className="absolute -top-1 -left-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                                title={`Remove image ${index + 1}`}
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Form Actions */}
                    <div className="flex gap-3 sm:gap-4 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition duration-200 text-sm sm:text-base disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 px-4 py-2 bg-[#A27B5C] text-white rounded-md hover:bg-[#8B6A47] transition duration-200 flex items-center justify-center gap-2 text-sm sm:text-base disabled:opacity-50"
                        >
                            {loading ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                    {editingRoom ? 'Updating...' : 'Adding...'}
                                </>
                            ) : (
                                <>
                                    <FaSave className="w-4 h-4" />
                                    {editingRoom ? 'Update Room' : 'Add Room'}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const getRoomTypeIcon = (roomType) => {
    if (!roomType) return <FaBed className="text-gray-600 text-sm sm:text-base" />;

    switch (roomType.toLowerCase()) {
        case 'suite':
        case 'premium':
            return <FaCrown className="text-yellow-600 text-sm sm:text-base" />;
        case 'deluxe':
            return <FaHome className="text-blue-600 text-sm sm:text-base" />;
        default:
            return <FaBed className="text-gray-600 text-sm sm:text-base" />;
    }
};

// Room Details Modal Component
const RoomDetailsModal = ({ isOpen, onClose, room, currentImageIndex, setCurrentImageIndex }) => {
    if (!isOpen || !room) return null;

    const images = room.imagePath && room.imagePath.length > 0 
        ? room.imagePath.map(img => `/images/rooms/${img}`)
        : ['/default-room.jpg'];

    const nextImage = () => {
        setCurrentImageIndex((prev) => (prev + 1) % images.length);
    };

    const prevImage = () => {
        setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    const handleBackdropClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn"
            onClick={handleBackdropClick}
        >
            <div 
                className="bg-white rounded-lg sm:rounded-xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl animate-slideUp"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex justify-between items-center p-4 sm:p-6 border-b border-gray-200 bg-gradient-to-r from-[#A27B5C] to-[#8B6A47] text-white">
                    <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
                        {getRoomTypeIcon(room.roomType)}
                        Room {room.roomNumber || 'N/A'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-full transition duration-200"
                    >
                        <FaTimes className="w-5 h-5" />
                    </button>
                </div>

                <div className="overflow-y-auto max-h-[calc(90vh-80px)]">
                    {/* Enhanced Image Slider */}
                    <div className="relative bg-gradient-to-br from-gray-900 to-gray-700 overflow-hidden">
                        <div className="relative h-64 sm:h-80 md:h-96 group">
                            {/* Main Image with Smooth Transitions */}
                            <div className="relative w-full h-full">
                                <img
                                    key={currentImageIndex}
                                    src={images[currentImageIndex]}
                                    alt={`Room ${room.roomNumber || 'N/A'} - Image ${currentImageIndex + 1}`}
                                    className="w-full h-full object-cover transition-all duration-700 ease-in-out animate-imageSlide"
                                    style={{
                                        filter: !room.available ? 'grayscale(30%) brightness(0.8)' : 'none'
                                    }}
                                />
                                
                                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/10"></div>
                            </div>
                            
                            {!room.available && (
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center animate-pulse">
                                    <div className="bg-red-500 text-white px-6 py-3 rounded-full text-lg font-semibold shadow-lg border-2 border-white/30 animate-bounce">
                                        OCCUPIED
                                    </div>
                                </div>
                            )}

                            {/* Enhanced Navigation Arrows */}
                            {images.length > 1 && (
                                <>
                                    <button
                                        onClick={prevImage}
                                        className="absolute left-3 top-1/2 transform -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-3 rounded-full hover:bg-white/30 hover:scale-110 transition-all duration-300 opacity-0 group-hover:opacity-100 shadow-lg border border-white/30"
                                    >
                                        <FaChevronLeft className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={nextImage}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-3 rounded-full hover:bg-white/30 hover:scale-110 transition-all duration-300 opacity-0 group-hover:opacity-100 shadow-lg border border-white/30"
                                    >
                                        <FaChevronRight className="w-5 h-5" />
                                    </button>
                                </>
                            )}

                            {/* Enhanced Image Counter */}
                            <div className="absolute bottom-4 right-4 bg-black/70 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-medium shadow-lg border border-white/20">
                                <span className="text-[#A27B5C] font-bold">{currentImageIndex + 1}</span>
                                <span className="mx-1">/</span>
                                <span>{images.length}</span>
                            </div>

                            {/* Image Dots Indicator */}
                            {images.length > 1 && (
                                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
                                    {images.map((_, index) => (
                                        <button
                                            key={index}
                                            onClick={() => setCurrentImageIndex(index)}
                                            className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                                index === currentImageIndex
                                                    ? 'bg-[#A27B5C] w-6'
                                                    : 'bg-white/50 hover:bg-white/80'
                                            }`}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Enhanced Thumbnail Strip */}
                        {images.length > 1 && (
                            <div className="flex gap-3 p-4 overflow-x-auto bg-gradient-to-r from-gray-50 to-gray-100 scrollbar-thin scrollbar-thumb-[#A27B5C] scrollbar-track-gray-200">
                                {images.map((img, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setCurrentImageIndex(index)}
                                        className={`flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-all duration-300 transform hover:scale-105 ${
                                            index === currentImageIndex 
                                                ? 'border-[#A27B5C] shadow-lg ring-2 ring-[#A27B5C]/20' 
                                                : 'border-gray-300 hover:border-[#A27B5C] hover:shadow-md'
                                        }`}
                                    >
                                        <img
                                            src={img}
                                            alt={`Thumbnail ${index + 1}`}
                                            className="w-full h-full object-cover  duration-300"
                                            style={{
                                                filter: index === currentImageIndex ? 'brightness(1.1)' : 'brightness(0.8)'
                                            }}
                                        />
                                        {index === currentImageIndex && (
                                            <div className="absolute inset-0 bg-[#A27B5C]/20 flex items-center justify-center">
                                                <div className="w-2 h-2  rounded-full"></div>
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Room Details */}
                    <div className="p-4 sm:p-6 space-y-6 bg-gradient-to-br from-white to-gray-50">
                        {/* Basic Info */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300">
                                <h3 className="text-lg font-semibold text-[#2C3930] mb-4 flex items-center gap-2">
                                    <div className="w-2 h-2 bg-[#A27B5C] rounded-full"></div>
                                    Room Information
                                </h3>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                                        <FaHome className="text-[#A27B5C] w-5 h-5" />
                                        <div>
                                            <p className="text-sm text-gray-600">Room Type</p>
                                            <p className="font-medium text-[#2C3930]">{room.roomType || 'N/A'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                                        <FaBed className="text-[#A27B5C] w-5 h-5" />
                                        <div>
                                            <p className="text-sm text-gray-600">Bed Type</p>
                                            <p className="font-medium text-[#2C3930]">{room.bedType || 'N/A'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                                        <div className={`w-5 h-5 rounded-full ${room.available ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></div>
                                        <div>
                                            <p className="text-sm text-gray-600">Availability</p>
                                            <p className={`font-medium ${room.available ? 'text-green-600' : 'text-red-600'}`}>
                                                {room.available ? 'Available' : 'Occupied'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300">
                                <h3 className="text-lg font-semibold text-[#2C3930] mb-4 flex items-center gap-2">
                                    <div className="w-2 h-2 bg-[#A27B5C] rounded-full"></div>
                                    Pricing
                                </h3>
                                <div className="bg-gradient-to-br from-[#A27B5C]/10 to-[#8B6A47]/10 p-6 rounded-xl border border-[#A27B5C]/20 hover:shadow-lg transition-all duration-300">
                                    <p className="text-sm text-gray-600 mb-2">Price per night</p>
                                    <p className="text-2xl sm:text-3xl font-bold text-[#A27B5C] animate-pulse">
                                        LKR {(room.price || 0).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </div>

                    
                    </div>
                </div>
            </div>
        </div>
    );
};

export default function RoomsPage() {
    const [rooms, setRooms] = useState([]);
    const [selectedTab, setSelectedTab] = useState("available");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isRoomDetailsOpen, setIsRoomDetailsOpen] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [editingRoom, setEditingRoom] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [roomsPerPage] = useState(6);
    const [searchTerm, setSearchTerm] = useState("");
    const [roomTypeFilter, setRoomTypeFilter] = useState("all");
    const [bedTypeFilter, setBedTypeFilter] = useState("all");
    const [priceFilter, setPriceFilter] = useState("all");
    const fileInputRef = useRef(null);
    const router = useRouter();
    const [formData, setFormData] = useState({
        roomType: "",
        roomNumber: "",
        bedType: "",
        available: true,
        price: "",
        imagePath: []
    });

    useEffect(() => {
        fetchRooms();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [selectedTab, searchTerm, roomTypeFilter, bedTypeFilter, priceFilter]);

    const fetchRooms = async () => {
        try {
            setLoading(true);
            const response = await getAllRooms();
            setRooms(response.data || []);
            toast.success('Rooms loaded successfully!');
        } catch (error) {
            console.error('Error fetching rooms:', error);

            let errorMessage = 'Failed to load rooms';

            if (error.response) {
                const { status, data } = error.response;

                switch (status) {
                    case 401:
                        errorMessage = 'Unauthorized access. Please login again.';
                        break;
                    case 403:
                        errorMessage = 'You do not have permission to view rooms.';
                        break;
                    case 404:
                        errorMessage = 'Room service not found.';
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

            // Fallback data
            setRooms([
                {
                    id: 1,
                    roomType: "Deluxe",
                    roomNumber: "D034",
                    bedType: "Queen",
                    available: false,
                    price: 12000,
                    imagePath: []
                },
                {
                    id: 2,
                    roomType: "Suite",
                    roomNumber: "S001",
                    bedType: "King",
                    available: true,
                    price: 25000,
                    imagePath: []
                },
                {
                    id: 3,
                    roomType: "Standard",
                    roomNumber: "ST102",
                    bedType: "Single",
                    available: true,
                    price: 8000,
                    imagePath: []
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const filteredRooms = rooms.filter(room => {
        const roomNumber = room.roomNumber || '';
        const roomType = room.roomType || '';
        const bedType = room.bedType || '';
        const price = room.price || 0;

        const matchesTab = selectedTab === "available" ? room.available : !room.available;

        const matchesSearch = roomNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
            roomType.toLowerCase().includes(searchTerm.toLowerCase()) ||
            bedType.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesRoomType = roomTypeFilter === "all" || roomType === roomTypeFilter;
        const matchesBedType = bedTypeFilter === "all" || bedType === bedTypeFilter;

        let matchesPrice = true;
        if (priceFilter !== "all") {
            switch (priceFilter) {
                case "low":
                    matchesPrice = price < 10000;
                    break;
                case "medium":
                    matchesPrice = price >= 10000 && price < 20000;
                    break;
                case "high":
                    matchesPrice = price >= 20000;
                    break;
            }
        }

        return matchesTab && matchesSearch && matchesRoomType && matchesBedType && matchesPrice;
    });

    const indexOfLastRoom = currentPage * roomsPerPage;
    const indexOfFirstRoom = indexOfLastRoom - roomsPerPage;
    const currentRooms = filteredRooms.slice(indexOfFirstRoom, indexOfLastRoom);
    const totalPages = Math.ceil(filteredRooms.length / roomsPerPage);

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    const handleBookRoom = (roomId) => {
        router.push(`/dashboard/booking?roomId=${roomId}`);
    };

    const handleAddRoom = () => {
        setEditingRoom(null);
        setFormData({
            roomType: "",
            roomNumber: "",
            bedType: "",
            available: true,
            price: "",
            imagePath: []
        });
        setError("");
        setIsModalOpen(true);
    };

    const handleEditRoom = (room) => {
        setEditingRoom(room);
        setFormData({
            roomType: room.roomType || "",
            roomNumber: room.roomNumber || "",
            bedType: room.bedType || "",
            available: room.available ?? true,
            price: room.price ? room.price.toString() : "",
            imagePath: []
        });
        setError("");
        setIsModalOpen(true);
    };

    const handleDeleteRoom = async (room) => {
        // Check if room is occupied (not available)
        if (!room.available) {
            Swal.fire({
                title: 'Cannot Delete Room',
                html: `
                <div class="text-left">
                    <p class="mb-2">This room cannot be deleted because it is currently occupied.</p>
                    <div class="bg-gray-100 p-3 rounded-lg">
                        <p><strong>Room:</strong> ${room.roomNumber || 'N/A'} - ${room.roomType || 'N/A'}</p>
                        <p><strong>Bed Type:</strong> ${room.bedType || 'N/A'}</p>
                        <p><strong>Price:</strong> LKR ${(room.price || 0).toLocaleString()}</p>
                        <p><strong>Status:</strong> <span class="text-red-600 font-semibold">Occupied</span></p>
                    </div>
                    <p class="mt-2 text-amber-600 text-sm">Please wait until the room becomes available before attempting to delete it.</p>
                </div>
            `,
                icon: 'warning',
                confirmButtonColor: '#A27B5C',
                confirmButtonText: 'Understood',
                customClass: {
                    popup: 'rounded-xl',
                    title: 'text-xl font-bold text-gray-800',
                    htmlContainer: 'text-gray-600',
                    confirmButton: 'px-6 py-2 rounded-lg font-medium'
                },
                buttonsStyling: false
            });
            return;
        }

        const result = await Swal.fire({
            title: 'Delete Room?',
            html: `
            <div class="text-left">
                <p class="mb-2">Are you sure you want to delete this room?</p>
                <div class="bg-gray-100 p-3 rounded-lg">
                    <p><strong>Room:</strong> ${room.roomNumber || 'N/A'} - ${room.roomType || 'N/A'}</p>
                    <p><strong>Bed Type:</strong> ${room.bedType || 'N/A'}</p>
                    <p><strong>Price:</strong> LKR ${(room.price || 0).toLocaleString()}</p>
                    <p><strong>Status:</strong> <span class="text-green-600 font-semibold">Available</span></p>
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
                    text: 'Please wait while we delete the room.',
                    allowOutsideClick: false,
                    allowEscapeKey: false,
                    showConfirmButton: false,
                    didOpen: () => {
                        Swal.showLoading();
                    }
                });

                await deleteRoom(room.id);
                await fetchRooms();

                Swal.fire({
                    title: 'Deleted!',
                    text: `Room ${room.roomNumber || 'N/A'} has been deleted successfully.`,
                    icon: 'success',
                    confirmButtonColor: '#A27B5C',
                    customClass: {
                        popup: 'rounded-xl',
                        title: 'text-xl font-bold text-gray-800',
                        confirmButton: 'px-6 py-2 rounded-lg font-medium'
                    },
                    buttonsStyling: false
                });

                toast.success('Room deleted successfully!');
            } catch (error) {
                console.error('Error deleting room:', error);

                let errorMessage = 'Failed to delete room';

                if (error.response) {
                    const { status, data } = error.response;

                    switch (status) {
                        case 401:
                            errorMessage = 'Unauthorized. Please login again.';
                            break;
                        case 403:
                            errorMessage = 'You do not have permission to delete rooms.';
                            break;
                        case 404:
                            errorMessage = 'Room not found.';
                            break;
                        case 409:
                            errorMessage = 'Cannot delete room. It may have active bookings.';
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

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        setFormData(prev => ({
            ...prev,
            imagePath: [...prev.imagePath, ...files]
        }));
        e.target.value = '';
    };

    const handleAddImagesClick = () => {
        fileInputRef.current?.click();
    };

    const removeImage = (indexToRemove) => {
        setFormData(prev => ({
            ...prev,
            imagePath: prev.imagePath.filter((_, index) => index !== indexToRemove)
        }));
    };

    const clearAllImages = () => {
        setFormData(prev => ({
            ...prev,
            imagePath: []
        }));
    };

    const saveImagesToDirectory = async (imageFiles) => {
        const imagePaths = [];

        for (let i = 0; i < imageFiles.length; i++) {
            const file = imageFiles[i];
            const timestamp = Date.now();
            const fileName = `room_${timestamp}_${i + 1}.${file.name.split('.').pop()}`;

            const formData = new FormData();
            formData.append('image', file);
            formData.append('fileName', fileName);
            formData.append('directory', 'rooms');

            const response = await fetch('/api/upload-image', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (response.ok) {
                imagePaths.push(fileName);
            } else {
                throw new Error(result.error);
            }
        }

        return imagePaths;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        let imagePaths = [];

        if (formData.imagePath && formData.imagePath.length > 0 && formData.imagePath[0] instanceof File) {
            try {
                imagePaths = await saveImagesToDirectory(formData.imagePath);
            } catch (error) {
                setError('Failed to upload images.');
                toast.error('Failed to upload images.');
                setLoading(false);
                return;
            }
        }

        const submitData = {
            roomType: formData.roomType,
            roomNumber: formData.roomNumber,
            bedType: formData.bedType,
            available: formData.available,
            price: parseFloat(formData.price),
            imagePath: imagePaths
        };

        try {
            if (editingRoom) {
                await updateRoom(editingRoom.id, submitData);
                toast.success('Room updated successfully!');
            } else {
                await addRoom(submitData);
                toast.success('Room added successfully!');
            }
            setIsModalOpen(false);
            await fetchRooms();
        } catch (error) {
            console.error('Error saving room:', error);

            let errorMessage = `Failed to ${editingRoom ? 'update' : 'add'} room`;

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
                        errorMessage = 'You do not have permission to manage rooms.';
                        break;
                    case 409:
                        errorMessage = 'Room number already exists. Please choose a different room number.';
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

     const handleShowRoomDetails = (room) => {
        setSelectedRoom(room);
        setCurrentImageIndex(0);
        setIsRoomDetailsOpen(true);
    };

    const getRoomTypeIcon = (roomType) => {
        if (!roomType) return <FaBed className="text-gray-600 text-sm sm:text-base" />;

        switch (roomType.toLowerCase()) {
            case 'suite':
            case 'premium':
                return <FaCrown className="text-yellow-600 text-sm sm:text-base" />;
            case 'deluxe':
                return <FaHome className="text-blue-600 text-sm sm:text-base" />;
            default:
                return <FaBed className="text-gray-600 text-sm sm:text-base" />;
        }
    };

const RoomCard = ({ room }) => (
    <div className="bg-white rounded-lg sm:rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition duration-300 relative group">
        <div className="relative">
            <img
                src={
                    room.imagePath && room.imagePath.length > 0
                        ? `/images/rooms/${room.imagePath[0]}`
                        : "/default-room.jpg"
                }
                alt={`Room ${room.roomNumber || 'N/A'}`}
                className="w-full h-32 sm:h-40 object-cover cursor-pointer"
                onClick={() => handleShowRoomDetails(room)}
            />
            {room.imagePath && room.imagePath.length > 1 && (
                <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                    +{room.imagePath.length - 1} more
                </div>
            )}

            {/* Occupied room overlay */}
            {!room.available && (
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <div className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                        OCCUPIED
                    </div>
                </div>
            )}

            <div className="absolute top-2 right-2 flex gap-1 sm:gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        handleShowRoomDetails(room);
                    }}
                    className="bg-blue-500 text-white px-1.5 py-1 sm:px-2 sm:py-1 rounded-md text-xs hover:bg-blue-600 flex items-center gap-1"
                >
                    <FaEye className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                    <span className="hidden sm:inline">View</span>
                </button>
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        handleEditRoom(room);
                    }}
                    className="bg-[#A27B5C] text-white px-1.5 py-1 sm:px-2 sm:py-1 rounded-md text-xs hover:bg-[#8B6A47] flex items-center gap-1"
                >
                    <FaEdit className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                    <span className="hidden sm:inline">Edit</span>
                </button>
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteRoom(room);
                    }}
                    disabled={!room.available}
                    className={`px-1.5 py-1 sm:px-2 sm:py-1 rounded-md text-xs flex items-center gap-1 transition ${!room.available
                            ? 'bg-gray-400 text-gray-200 cursor-not-allowed opacity-50'
                            : 'bg-red-500 text-white hover:bg-red-600'
                        }`}
                    title={!room.available ? 'Cannot delete occupied room' : 'Delete room'}
                >
                    <FaTrash className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                    <span className="hidden sm:inline">Delete</span>
                </button>
            </div>
        </div>
        <div 
            className="p-3 sm:p-4 space-y-1 text-[#2C3930] cursor-pointer"
            onClick={() => handleShowRoomDetails(room)}
        >
            <div className="flex items-center justify-between mb-2">
                <h3 className="text-base sm:text-lg font-semibold truncate">
                    Room {room.roomNumber || 'N/A'}
                </h3>
                <div className="flex items-center gap-1 flex-shrink-0">
                    {getRoomTypeIcon(room.roomType)}
                    <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-xs font-medium ${(room.roomType === 'Suite' || room.roomType === 'Premium')
                            ? 'bg-yellow-100 text-yellow-800'
                            : room.roomType === 'Deluxe'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-gray-100 text-gray-800'
                        }`}>
                        {room.roomType || 'N/A'}
                    </span>
                </div>
            </div>
            <p className="text-xs sm:text-sm">
                <span className="font-medium">Bed:</span> {room.bedType || 'N/A'}
            </p>
            <p className="text-xs sm:text-sm">
                <span className="font-medium">Status:</span>
                <span className={`ml-1 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-xs font-medium ${room.available
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                    {room.available ? "Available" : "Occupied"}
                </span>
            </p>
            <p className="text-xs sm:text-sm">
                <span className="font-medium">Price:</span>
                <span className="text-sm sm:text-lg font-bold text-[#A27B5C] ml-1">
                    LKR {(room.price || 0).toLocaleString()}
                </span>
            </p>

            {room.available && (
                <div className="pt-2">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            handleBookRoom(room.id);
                        }}
                        className="w-full bg-[#A27B5C] text-white px-3 py-2 rounded-md hover:bg-[#cb9c75] transition duration-200 font-medium text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-1 sm:gap-2"
                    >
                        <FaCalendarAlt className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span className="hidden sm:inline">Book Now</span>
                        <span className="sm:hidden">Book</span>
                    </button>
                </div>
            )}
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

            {/* Room Form Modal */}
            <RoomFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                editingRoom={editingRoom}
                formData={formData}
                setFormData={setFormData}
                loading={loading}
                error={error}
                setError={setError}
                onSubmit={handleSubmit}
                fileInputRef={fileInputRef}
                handleImageChange={handleImageChange}
                handleAddImagesClick={handleAddImagesClick}
                removeImage={removeImage}
                clearAllImages={clearAllImages}
            />

             {/* Room Details Modal */}
            <RoomDetailsModal
                isOpen={isRoomDetailsOpen}
                onClose={() => setIsRoomDetailsOpen(false)}
                room={selectedRoom}
                currentImageIndex={currentImageIndex}
                setCurrentImageIndex={setCurrentImageIndex}
                
            />

            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
                <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-[#2C3930]">
                    Room Management
                </h1>
                <button
                    onClick={handleAddRoom}
                    className="bg-[#A27B5C] text-white px-3 py-2 sm:px-4 sm:py-2 rounded-md hover:bg-[#8B6A47] transition duration-200 font-medium flex items-center gap-1 sm:gap-2 text-sm sm:text-base"
                >
                    <FaPlus className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">Add Room</span>
                    <span className="sm:hidden">Add</span>
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
                <div className="bg-[#A27B5C] text-white rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs sm:text-sm lg:text-lg font-semibold">Total Rooms</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold">{rooms.length}</p>
                        </div>
                        <FaHome className="text-xl sm:text-3xl lg:text-4xl opacity-70" />
                    </div>
                </div>
                <div className="bg-[#3F4F44] text-white rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs sm:text-sm lg:text-lg font-semibold">Available</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold">
                                {rooms.filter(room => room.available).length}
                            </p>
                        </div>
                        <FaBed className="text-xl sm:text-3xl lg:text-4xl opacity-70" />
                    </div>
                </div>
                <div className="bg-[#2C3930] text-[#DCD7C9] rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs sm:text-sm lg:text-lg font-semibold">Occupied</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold">
                                {rooms.filter(room => !room.available).length}
                            </p>
                        </div>
                        <FaBed className="text-xl sm:text-3xl lg:text-4xl opacity-70" />
                    </div>
                </div>
                <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs sm:text-sm lg:text-lg font-semibold">Premium Rooms</p>
                            <p className="text-lg sm:text-2xl lg:text-3xl font-bold">
                                {rooms.filter(room => room.roomType === 'Suite' || room.roomType === 'Premium').length}
                            </p>
                        </div>
                        <FaCrown className="text-xl sm:text-3xl lg:text-4xl opacity-70" />
                    </div>
                </div>
            </div>

            {/* Error Alert */}
            {error && (
                <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-3 py-2 sm:px-4 sm:py-3 rounded mb-4 text-sm">
                    {error} - Showing fallback data
                </div>
            )}

            {/* Search and Filters */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-3 sm:gap-4">
                <div className="lg:col-span-2">
                    <input
                        type="text"
                        placeholder="Search by room number, type, or bed type..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full p-2 sm:p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm sm:text-base"
                    />
                </div>
                <div>
                    <select
                        value={roomTypeFilter}
                        onChange={(e) => setRoomTypeFilter(e.target.value)}
                        className="w-full p-2 sm:p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm sm:text-base"
                    >
                        <option value="all">All Room Types</option>
                        <option value="Standard">Standard</option>
                        <option value="Deluxe">Deluxe</option>
                        <option value="Suite">Suite</option>
                        <option value="Premium">Premium</option>
                    </select>
                </div>
                <div>
                    <select
                        value={bedTypeFilter}
                        onChange={(e) => setBedTypeFilter(e.target.value)}
                        className="w-full p-2 sm:p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm sm:text-base"
                    >
                        <option value="all">All Bed Types</option>
                        <option value="Single">Single</option>
                        <option value="Twin">Twin</option>
                        <option value="Queen">Queen</option>
                        <option value="King">King</option>
                    </select>
                </div>
                <div>
                    <select
                        value={priceFilter}
                        onChange={(e) => setPriceFilter(e.target.value)}
                        className="w-full p-2 sm:p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#A27B5C] text-gray-900 text-sm sm:text-base"
                    >
                        <option value="all">All Prices</option>
                        <option value="low">Under LKR 10,000</option>
                        <option value="medium">LKR 10,000 - 20,000</option>
                        <option value="high">Above LKR 20,000</option>
                    </select>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4 text-xs sm:text-sm font-medium">
                <button
                    className={`px-3 py-2 sm:px-4 sm:py-2 rounded-full transition ${selectedTab === "available"
                        ? "bg-[#A27B5C] text-white"
                        : "bg-[#DCD7C9] text-[#2C3930]"
                        }`}
                    onClick={() => setSelectedTab("available")}
                >
                    Available Rooms ({rooms.filter(r => r.available).length})
                </button>
                <button
                    className={`px-3 py-2 sm:px-4 sm:py-2 rounded-full transition ${selectedTab === "unavailable"
                        ? "bg-[#A27B5C] text-white"
                        : "bg-[#DCD7C9] text-[#2C3930]"
                        }`}
                    onClick={() => setSelectedTab("unavailable")}
                >
                    Occupied Rooms ({rooms.filter(r => !r.available).length})
                </button>
            </div>

            {/* Pagination Info */}
            {filteredRooms.length > 0 && (
                <div className="text-xs sm:text-sm text-gray-600 bg-gray-50 p-2 sm:p-3 rounded-md">
                    Showing {indexOfFirstRoom + 1} to {Math.min(indexOfLastRoom, filteredRooms.length)} of {filteredRooms.length} rooms
                    (Page {currentPage} of {totalPages})
                </div>
            )}

            {/* Rooms Grid */}
            {loading ? (
                <div className="flex items-center justify-center h-48 sm:h-64">
                    <div className="text-base sm:text-lg text-gray-500">Loading rooms...</div>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                        {currentRooms.map(room => (
                            <RoomCard key={room.id} room={room} />
                        ))}
                    </div>

                    {filteredRooms.length > roomsPerPage && (
                        <Pagination />
                    )}

                    {filteredRooms.length === 0 && (
                        <div className="text-center py-8 sm:py-12">
                            <div className="flex flex-col items-center space-y-4">
                                <FaBed className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400" />
                                <p className="text-gray-500 text-base sm:text-lg">
                                    No {selectedTab} rooms found matching your criteria.
                                </p>
                                <button
                                    onClick={() => {
                                        setSearchTerm("");
                                        setRoomTypeFilter("all");
                                        setBedTypeFilter("all");
                                        setPriceFilter("all");
                                    }}
                                    className="text-[#A27B5C] hover:text-[#8B6A47] font-medium text-sm"
                                >
                                    Clear filters
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}