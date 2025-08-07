import API from "./API";

export const makeReservation = async (reservationData) => {
    return await API.post('/reservations', reservationData);
}

export const getAllReservations = async () => {
    return await API.get('/reservations');
}

export const getReservationById = async (reservationId) => {
    return await API.get(`/reservations/${reservationId}`);
}

export const confirmorCancelReservation = async (reservationId, action) => {
    return await API.patch(`/reservations/${reservationId}/${action}`);
}