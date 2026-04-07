import axios from "axios";
import host from "./../../context/config";

export const createUser = async (userData) => {
    try {
        const response = await axios.post( `${host}/api/newuser`, userData, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        return response.data;
    } catch (error) {
        console.error("Error creating user:", error);
        throw error;
    }
};
