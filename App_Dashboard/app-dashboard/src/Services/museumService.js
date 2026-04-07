import axios from "axios";
import host from "../context/config";

export const getMuseums = async (token) => {
    const res = await axios.post(`${host}/api/museum/get`, {}, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.data.data;
};

export const createMuseum = async (museum_name, token) => {
    const payload = { museum_name };
    const res = await axios.post(`${host}/api/museum/create`, payload, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
};

export const updateMuseum = async (payload, token) => {
    // payload should include: museum_id, museum_name?, deleted?
    const res = await axios.post(`${host}/api/museum/update`, payload, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
};
