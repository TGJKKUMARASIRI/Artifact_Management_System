import axios from "axios";
import host from "../context/config";

export const getCollectionsByCategory = async (categoryId, token) => {
    const payload = { catagory_id: categoryId };
    const res = await axios.post(`${host}/api/collection/get`, payload, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.data.data;
};

export const createCollection = async (collection_name, catagory_id, token) => {
    const payload = { collection_name, catagory_id };
    const res = await axios.post(`${host}/api/collection/create`, payload, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
};

export const updateCollection = async (payload, token) => {
    // payload should include: collection_id, collection_name?, catagory_id?, deleted?
    const res = await axios.post(`${host}/api/collection/update`, payload, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
};