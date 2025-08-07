import API from "./API";

export const getAllCustomers = async () => {
    return await API.get('/customers');
}


export const getCustomerById = async (customerId) => {
    return await API.get(`/customers/${customerId}`);
}


export const addCustomer = async (customerData) => {
    return await API.post('/customers', customerData);
}


export const updateCustomer = async (customerId, customerData) => {
    return await API.put(`/customers/${customerId}`, customerData);
}

export const deleteCustomer = async (customerId) => {
    return await API.delete(`/customers/${customerId}`);
}

export const getCustomerByNic = async (nationalId) => {
    return await API.get(`/customers/by-nationalid/${nationalId}`);
}
