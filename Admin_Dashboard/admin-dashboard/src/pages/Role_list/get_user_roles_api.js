import axios from "axios";
import host from "../../context/config";

export const fetchUserRoles = async () => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${host}/api/user_roles/`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data; // Assuming API returns [{role_id: 1, role_name: "Admin"}, ...]
    } catch (error) {
        console.error("Error fetching user roles:", error);
        return [];
    }
};