import axios from "axios";
import host from "../../context/config";

export const fetch_user_logs = async (userId, page = 1, limit = 100) => {
    try {
        const token = localStorage.getItem("token");
        const response = await axios.get(`${host}/api/${userId}/logs`, {
            params: { page, limit },
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        console.error("Error fetching user logs:", error);
        return { logs: [], totalPages: 0, currentPage: 1 };
    }
};