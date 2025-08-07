import API from "./API";    

export const makePayment = async (bookingId,amount) => {
    return await API.post(`/payments/${bookingId}?amount=${amount}`);
}

export const getAllPayments = async () => {
    return await API.get('/payments');
}
export const getPaymentById = async (paymentId) => {
    return await API.get(`/payments/${paymentId}`);
}

export const deletePayment = async (paymentId) => {
    return await API.delete(`/payments/${paymentId}`);
}