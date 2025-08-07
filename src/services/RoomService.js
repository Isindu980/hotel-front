import API from "./API";    

//add room
export const addRoom = async (roomData) => {
    return await API.post('/rooms', roomData);
};

//get all rooms
export const getAllRooms = async () => {
    return await API.get('/rooms');
}

//get room by id
export const getRoomById = async (roomId) => {
    return await API.get(`/rooms/${roomId}`);
}

//update room
export const updateRoom = async (roomId, roomData) => {
    return await API.put(`/rooms/${roomId}`, roomData);
}

//get available rooms
export const getAvailableRooms = async () => {
    return await API.get(`/rooms/availability?available=true`);
}   

//get room by number
export const getRoomByNumber = async (roomNumber) => {
    return await API.get(`/rooms/by-number/${roomNumber}`);
}

//delete room
export const deleteRoom = async (roomId) => {
    return await API.delete(`/rooms/${roomId}`);
}
