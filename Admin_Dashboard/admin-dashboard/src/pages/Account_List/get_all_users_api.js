import axios from "axios";
import host from "../../context/config";

const api_url = `${host}/api/`;

export const fetch_users = async () => {
    try {
        const token = localStorage.getItem('token');
        const responce = await axios.get(api_url, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return responce.data;
    } catch (err) {
        console.error("Error fetching users", err);
        return [];
    }
};