import API from "./API";

//login
export const login = async (username, password) => {
    return await API.post('/auth/login', username, password);
};


