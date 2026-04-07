// import React from 'react';
// import { Box, Icon, IconButton, useTheme } from "@mui/material";
// import { useContext } from "react";
// import { colorModeContext, tokens } from "../../theme";
// import InputBase from "@mui/material/InputBase";
// import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
// import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
// import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';

// const Topbar = () => {
//     const theme = useTheme();
//     const colors = tokens(theme.palette.mode);
//     const colorMode = useContext(colorModeContext);

//     console.log("Theme in Topbar:", theme);
//     console.log("Colors in Topbar:", colors);
//     console.log("Color Mode in Topbar:", colorMode);

//     return (
//         <Box
//             display="flex"
//             justifyContent="flex-end"
//             p={2}
//             sx={{
//                 position: "sticky",   // or "fixed" if you want it always on top
//                 top: 0,
//                 zIndex: 1000,         // ensure it stays above other content
//                 // backgroundColor: colors.primary[400], // keep it visible and match your theme
//                 backgroundColor: theme.palette.background.default,
//                 width: "100%",        // full width
//             }}
//         >
//             <Box display="flex" justifyContent="flex-end" p={2}>
//                 <Box display="flex" >
//                     {/* <IconButton onClick={colorMode.toggleColorMode}>
//                         {theme.palette.mode === 'dark' ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
//                     </IconButton> */}
//                     <IconButton>
//                         <AccountCircleOutlinedIcon />
//                     </IconButton>
//                 </Box>
//             </Box>
//         </Box>
//     );
// };
import React, { useEffect, useState } from "react";
import { Box, IconButton, Typography, Paper, Button, Popper, ClickAwayListener, Divider, Avatar } from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import { AuthContext } from "../../context/AuthContext";
import { useContext } from "react";
import { jwtDecode } from "jwt-decode";
import { fetchUserRoles } from "../../pages/Role_list/get_user_roles_api"; // adjust path if needed

const Topbar = () => {
    const { logout } = useContext(AuthContext);
    const [anchorEl, setAnchorEl] = useState(null);
    const [user, setUser] = useState({ name: "", email: "", role_id: "", role_name: "" });

    const capitalizeWords = (str) =>
        str.replace(/\b\w/g, (char) => char.toUpperCase());

    // Decode JWT token
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            try {
                const decoded = jwtDecode(token);
                setUser((prev) => ({
                    ...prev,
                    name: decoded.name || "",
                    email: decoded.email || "",
                    role_id: decoded.role_id || ""
                }));
            } catch (err) {
                console.error("JWT decode failed:", err);
            }
        }
    }, []);

    // Fetch role name
    useEffect(() => {
        const getRoleName = async () => {
            if (!user.role_id) return;
            try {
                const roles = await fetchUserRoles();
                const roleObj = roles.find((r) => r.user_role_id === user.role_id);
                if (roleObj) setUser((prev) => ({ ...prev, role_name: roleObj.role }));
            } catch (err) {
                console.error("Failed to fetch role name:", err);
            }
        };
        getRoleName();
    }, [user.role_id]);

    const handleClick = (event) => {
        setAnchorEl(anchorEl ? null : event.currentTarget); // toggle on click
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const open = Boolean(anchorEl);

    return (
        <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            p={2}
            sx={{
                position: "sticky",
                top: 0,
                zIndex: 1000,
                backgroundColor: "background.default",
                width: "100%",
                borderBottom: "1px solid rgba(0,0,0,0.05)",
                boxShadow: "0px 2px 4px rgba(0,0,0,0.02)"
            }}
        >
            <Box></Box> {/* Empty box to push user menu to the right */}
            <ClickAwayListener onClickAway={handleClose}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <IconButton 
                        onClick={handleClick} 
                        sx={{ 
                            p: 0.5, 
                            border: '2px solid transparent',
                            transition: 'all 0.2s',
                            '&:hover': { border: '2px solid #6870fa' }
                        }}
                    >
                        <Avatar sx={{ bgcolor: '#6870fa', width: 40, height: 40 }}>
                            {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                        </Avatar>
                    </IconButton>

                    <Popper
                        open={open}
                        anchorEl={anchorEl}
                        placement="bottom-end"
                        modifiers={[
                            {
                                name: "offset",
                                options: { offset: [0, 12] },
                            },
                        ]}
                    >
                        <Paper
                            elevation={6}
                            sx={{
                                p: 3,
                                minWidth: 280,
                                display: "flex",
                                flexDirection: "column",
                                borderRadius: 3,
                                overflow: 'hidden'
                            }}
                        >
                            <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Avatar sx={{ bgcolor: '#6870fa', width: 50, height: 50 }}>
                                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                                </Avatar>
                                <Box>
                                    <Typography variant="h6" fontWeight={700} sx={{ lineHeight: 1.2 }}>
                                        {capitalizeWords(user.name)}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {user.email}
                                    </Typography>
                                </Box>
                            </Box>
                            
                            <Divider sx={{ my: 1 }} />
                            
                            <Box sx={{ my: 1.5 }}>
                                <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontWeight: 'bold' }}>
                                    Role
                                </Typography>
                                <Typography variant="h6" color="primary.main" fontWeight={600} sx={{ mt: 0.5 }}>
                                    {user.role_name || "N/A"}
                                </Typography>
                            </Box>

                            <Button
                                variant="contained"
                                color="error"
                                size="large"
                                onClick={logout}
                                startIcon={<LogoutIcon />}
                                sx={{ mt: 2, borderRadius: 2, textTransform: 'none', fontWeight: 'bold' }}
                            >
                                Sign Out
                            </Button>
                        </Paper>
                    </Popper>
                </Box>
            </ClickAwayListener>
        </Box>
    );
};

export default Topbar;
