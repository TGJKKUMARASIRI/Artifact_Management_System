import React, { useContext } from "react";
import { IconButton } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete"; // Material-UI edit icon
import { useNavigate } from "react-router-dom";
import { colors } from "./colors";
import Tooltip from '@mui/material/Tooltip';
import axios from "axios";
import Swal from "sweetalert2";
import host from "../context/config"; // Adjust the import path as necessary
import { AuthContext } from "../context/AuthContext";

const DeleteButton = ({ artifact }) => {
    const navigate = useNavigate(); // Use navigate to redirect if needed
    const token = localStorage.getItem('tokenApp');
    const { permissions = [] } = useContext(AuthContext);

    // Require delete permission
    if (!permissions.includes('artifact_delete')) return null;

    console.log("Artifact ID:", artifact); // Log the artifact ID for debugging

    const handleDelete = async () => {
        const confirm = await Swal.fire({
            title: "Are you sure?",
            text: "This will permanently delete the artifact and its images.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, delete it!",
        });

        if (confirm.isConfirmed) {
            try {
                // await axios.delete(`http://localhost:3000/api/artifacts/delete/${artifact.id}`);
                const response = await axios.post(`${host}/api/artifacts/delete`, { id: artifact }, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (response.status === 200) {
                    Swal.fire({
                        title: "Deleted!",
                        text: "The artifact has been deleted.",
                        icon: "success",
                        confirmButtonColor: "#28a745",
                    }).then(() => {
                        navigate(0); // Reload the page or redirect as needed
                    });
                }
                // Notify parent if needed
                // if (onDeleted) onDeleted();
            } catch (error) {
                console.error("Error deleting artifact:", error);
                Swal.fire({
                    title: "Error!",
                    text: "Failed to delete the artifact.",
                    icon: "error",
                    confirmButtonColor: "#d33",
                });
            }
        }
    };

    return (
        <Tooltip title="Delete the Artifact" arrow>
            <IconButton
                onClick={handleDelete}
                sx={{
                    // color: "#000", // Default icon color
                    // "&:hover": {
                    //     color: "#1976d2", // Blue color on hover
                    // },
                    "& .MuiSvgIcon-root": {
                        fontSize: 24, // Customize icon size if needed (default is 24)
                    },
                    color: colors.black, // Text color
                    borderRadius: "10%",
                    backgroundColor: colors.secondary, // Button background color
                    "&:hover": {
                        backgroundColor: colors.secondaryDark // Background color on hover
                    },
                }}
            >
                <DeleteIcon />
            </IconButton>
        </Tooltip>
    );
};

export default DeleteButton;