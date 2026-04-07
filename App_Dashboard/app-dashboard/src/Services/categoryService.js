import axios from "axios";
import host from "../context/config";

export const getCategories = async (token) => {
    const res = await axios.post(`${host}/api/catagory/get`, {}, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.data.data;
};

export const createCategory = async (catagory_name, token) => {
    const payload = { catagory_name };
    const res = await axios.post(`${host}/api/catagory/create`, payload, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
};

export const updateCategory = async (payload, token) => {
    // payload should include: catagory_id, catagory_name (optional), deleted (optional boolean)
    const res = await axios.post(`${host}/api/catagory/update`, payload, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
};