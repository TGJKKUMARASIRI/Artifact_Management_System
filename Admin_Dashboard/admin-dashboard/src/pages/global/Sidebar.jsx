import React, { useState, useContext, useEffect } from "react";
import { Sidebar, Menu, MenuItem } from "react-pro-sidebar";
import { Box, Typography, Avatar, useTheme } from "@mui/material";
import { tokens } from "../../theme";
import AccountBoxIcon from "@mui/icons-material/AccountBox";
import SecurityIcon from "@mui/icons-material/Security";
import CloudSyncIcon from "@mui/icons-material/CloudSync";
import { useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { jwtDecode } from "jwt-decode";

const Sidebar1 = () => {
    const theme = useTheme();
    const colors = tokens(theme.palette.mode);
    const [isCollapsed, setIsCollapsed] = useState(true);
    const navigate = useNavigate();
    const location = useLocation();
    const [selected, setSelected] = useState(location.pathname);
    const { logout } = useContext(AuthContext);
    const token = localStorage.getItem("token");
    let currentUserName = null;

    useEffect(() => {
        setSelected(location.pathname);
    }, [location]);

    const handleNavigation = (route) => {
        setSelected(route);
        navigate(route);
    };

    if (token) {
        try {
            const decoded = jwtDecode(token);
            console.log(decoded);
            currentUserName = decoded.name;
        } catch (err) {
            console.error("Failed to decode JWT", err);
        }
    }

    const capitalizeWords = (str) =>
        str.replace(/\b\w/g, (char) => char.toUpperCase());

    return (
        <Box
            sx={{
                "& .ps-sidebar-container": {
                    background: `${theme.palette.background.paper} !important`,
                },
                "& .ps-menu-button:hover": {
                    color: "#6870fa !important",
                    backgroundColor: "rgba(104, 112, 250, 0.08) !important",
                },
                "& .ps-active": {
                    color: "#6870fa !important",
                    backgroundColor: "rgba(104, 112, 250, 0.12) !important",
                    borderRight: "4px solid #6870fa",
                },
                "& .ps-menu-button": {
                    color: theme.palette.text.primary,
                },
            }}
        >
            <Box
                onMouseEnter={() => setIsCollapsed(false)}
                onMouseLeave={() => setIsCollapsed(true)}
                sx={{ height: "100vh" }}
            >
                <Sidebar collapsed={isCollapsed} backgroundColor={theme.palette.background.paper} style={{ height: "100%", borderRight: "1px solid rgba(0,0,0,0.05)", boxShadow: "2px 0 12px rgba(0,0,0,0.05)" }}>
                    {/* USER HEADER */}
                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            py: 4,
                            borderBottom: `1px solid rgba(0,0,0,0.05)`
                        }}
                    >
                        <Avatar
                            src=""
                            sx={{
                                width: isCollapsed ? 40 : 70,
                                height: isCollapsed ? 40 : 70,
                                transition: "0.3s ease",
                                mb: isCollapsed ? 0 : 2,
                                border: `2px solid #6870fa`,
                                boxShadow: '0 4px 8px rgba(104,112,250,0.2)',
                                bgcolor: '#f0f0f0',
                                color: '#6870fa'
                            }}
                        >
                            {currentUserName ? currentUserName.charAt(0).toUpperCase() : 'U'}
                        </Avatar>

                        {!isCollapsed && (
                            <Typography
                                variant="h5"
                                color={theme.palette.text.primary}
                                sx={{ textAlign: "center", fontWeight: 700, letterSpacing: '0.5px' }}
                            >
                                {capitalizeWords(currentUserName || "User")}
                            </Typography>
                        )}
                        {!isCollapsed && (
                            <Typography
                                variant="caption"
                                color="#6870fa"
                                sx={{ textAlign: "center", fontWeight: 600, mt: 0.5, textTransform: 'uppercase', letterSpacing: 1 }}
                            >
                                Admin Dashboard
                            </Typography>
                        )}
                    </Box>

                    {/* MENU ITEMS */}
                    <Box paddingLeft={isCollapsed ? undefined : "10%"} mt={3}>
                        <Menu iconShape="square" menuItemStyles={{
                            button: ({ active }) => {
                                return {
                                    backgroundColor: active ? "rgba(104, 112, 250, 0.12)" : "transparent",
                                    color: active ? "#6870fa" : theme.palette.text.primary,
                                    borderRight: active ? "4px solid #6870fa" : "4px solid transparent",
                                    transition: "all 0.2s ease"
                                };
                            }
                        }}>
                            <MenuItem
                                icon={<AccountBoxIcon />}
                                active={selected === "/account_list"}
                                onClick={() => handleNavigation("/account_list")}
                            >
                                {!isCollapsed && <Typography fontWeight={500}>Account List</Typography>}
                            </MenuItem>

                            <MenuItem
                                icon={<SecurityIcon />}
                                active={selected === "/role_list"}
                                onClick={() => handleNavigation("/role_list")}
                            >
                                {!isCollapsed && <Typography fontWeight={500}>Role List</Typography>}
                            </MenuItem>
                            <MenuItem
                                icon={<CloudSyncIcon />}
                                active={selected === "/backup"}
                                onClick={() => handleNavigation("/backup")}
                            >
                                {!isCollapsed && <Typography fontWeight={500}>System Backup</Typography>}
                            </MenuItem>                        </Menu>
                    </Box>
                </Sidebar>
            </Box>
        </Box>
    );
};

export default Sidebar1;
