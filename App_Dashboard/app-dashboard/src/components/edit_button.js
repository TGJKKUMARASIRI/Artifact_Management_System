import React, { useContext } from "react";
import { IconButton } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit"; // Material-UI edit icon
import { useNavigate } from "react-router-dom";
import { colors } from "./colors";
import Tooltip from '@mui/material/Tooltip';
import { AuthContext } from "../context/AuthContext";

const EditButton = ({ artifact }) => {
    const navigate = useNavigate();
    const { permissions = [] } = useContext(AuthContext);

    // Require edit permission
    if (!permissions.includes('artifact_edit')) return null;

    return (
        <Tooltip title="Edit the Artifact" arrow>
            <IconButton
                onClick={() => {
                    navigate("/Edit_Artifact", {
                        state: { artifact } // Pass the artifact data to the edit page
                    });
                }}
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
                <EditIcon />
            </IconButton>
        </Tooltip>
    );
};

export default EditButton;
