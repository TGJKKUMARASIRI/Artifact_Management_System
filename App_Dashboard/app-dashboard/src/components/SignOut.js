import React from "react";
import { IconButton } from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout"; // Material-UI sign-out icon
import { AuthContext } from "../context/AuthContext"; // Import the AuthContext
import { useContext } from "react";
import { colors } from "./colors"; // Import your color constants
import Tooltip from '@mui/material/Tooltip';

const SignOutIcon = () => {
    const { logout } = useContext(AuthContext);

    return (
        <Tooltip title="Log Out" arrow>
            <IconButton
                onClick={logout} // Triggers the logout function
                sx={{
                    // color: "#000", // Icon color (customize if needed)
                    // "&:hover": {
                    //     color: "#f00", // Change to a red color on hover for emphasis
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
                <LogoutIcon sx={{ fontSize: 20 }} />
            </IconButton>
        </Tooltip>
    );
};

export default SignOutIcon;
