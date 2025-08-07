import API from "./API";

//admin register
export const adminRegister = async (userData) => {
    return await API.post('/admin/register', userData);
};

//getAllAdmins
export const getAllAdmins = async () => {   
    return await API.get('/admin/all');
}

//getAdminById
export const getAdminById = async (adminId) => {
    return await API.get(`/admin/${adminId}`);
}   

//updateAdmin
export const updateAdmin = async (adminId, adminData) => {
    return await API.put(`/admin/${adminId}`, adminData);
}

//deleteAdmin
export const deleteAdmin = async (adminId) => {
    return await API.delete(`/admin/${adminId}`);
}