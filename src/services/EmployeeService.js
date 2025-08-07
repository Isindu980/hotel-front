import API from "./API";



//employee register
export const employeeRegister = async (userData) => {
    return await API.post('/admin/add-employee', userData);
};

export const getAllEmployees = async () => {
    return await API.get('/admin/employees');
}

export const getEmployeeById = async (employeeId) => {
    return await API.get(`/admin/employees/${employeeId}`);
}

export const getRoomboy = async () => {
    return await API.get('/admin/roomboys');
}

export const updateEmployee = async (employeeId, employeeData) => {
    return await API.put(`/admin/employees/${employeeId}`, employeeData);
}

export const deleteEmployee = async (employeeId) => {
    return await API.delete(`/admin/employees/${employeeId}`);
}