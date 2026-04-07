import React from "react";
import { Box, IconButton } from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout"; // Material-UI sign-out icon
import { AuthContext } from "../context/AuthContext"; // Import the AuthContext
import { useContext } from "react";
import { colors } from "./colors";

const Footer = () => {
    const { logout } = useContext(AuthContext);
    return (
        <Box
            component="footer"
            sx={{
                // position: "fixed", // Fixes the footer to the bottom
                bottom: 0,
                width: "100%",
                display: "flex",
                justifyContent: "flex-end", // Aligns the button to the right
                backgroundColor: colors.primary, // Optional background color for footer
                padding: 1,
                boxShadow: "none", // Subtle shadow for style
            }}
        >
            <IconButton
                onClick={logout} // This triggers the sign-out logic
                sx={{
                    color: "#000", // Icon color (change if needed)
                }}
            >
                <LogoutIcon />
            </IconButton>
        </Box>
    );
};

export default Footer;
