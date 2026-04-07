import axios from "axios";
import host from "../context/config";

export const getObjectTypesByCollection = async (collectionId, token) => {
    const payload = { collection_id: collectionId };
    const res = await axios.post(`${host}/api/object_type/get`, payload, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.data.data;
};

export const createObjectType = async (object_type_name, collection_id, token) => {
    const payload = { object_type_name, collection_id };
    const res = await axios.post(`${host}/api/object_type/create`, payload, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
};

export const updateObjectType = async (payload, token) => {
    // payload should include: object_type_id, object_type_name?, collection_id?, deleted?
    const res = await axios.post(`${host}/api/object_type/update`, payload, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
};