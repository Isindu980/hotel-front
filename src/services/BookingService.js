import API from "./API";    


export const addBooking = async (bookingData) => {
    return await API.post('/bookings', bookingData);
}

export const getAllBookings = async () => {
    return await API.get('/bookings');
}

export const getBookingById = async (bookingId) => {
    return await API.get(`/bookings/${bookingId}`);
}

export const getBookingsByCustomerId = async (customerId) => {
    return await API.get(`/bookings/customer/${customerId}`);
}

export const updateBookingStatus = async (bookingId, status) => {
    return await API.patch(`/bookings/${bookingId}/status?status=${ status }` );
}

export const deleteBooking = async (bookingId) => {
    return await API.delete(`/bookings/${bookingId}`);
}   

export const getmonthlyBookings = async () => {
    return await API.get(`/bookings/monthly-count`);
}