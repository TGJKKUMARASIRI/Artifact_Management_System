import axios from "axios";
import host from "./../../context/config";

export const createUserRole = async (userData) => {
    try {
        const response = await axios.post( `${host}/api/user_roles/create_user`, userData, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        return response.data;
    } catch (error) {
        console.error("Error creating user:", error);
        throw error;
    }
};
