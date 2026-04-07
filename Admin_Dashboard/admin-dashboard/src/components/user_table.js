import React, { useEffect, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { fetch_users } from "../pages/Account_List/get_all_users_api";
import { Box, Button, Typography, Chip, IconButton, Tooltip, Paper } from "@mui/material";
import { Edit as EditIcon, Block as BlockIcon, History as HistoryIcon } from "@mui/icons-material";
import { handleDelete } from "../pages/Account_List/delete_user";
import Etid_user_modal from "../pages/Account_List/Edit_user_modal";
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";

const User_table = () => {
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [editOpen, setEditOpen] = useState(false);
    const navigate = useNavigate();
    const token = localStorage.getItem("token");
    let currentUserId = null;


    if (token) {
        const decoded = jwtDecode(token);
        currentUserId = decoded.user_id; 
    }

    useEffect(() => {
        const getUsers = async () => {
            const data = await fetch_users();
            // console.log(data); 
            setUsers(data.filter(u => u.user_id !== currentUserId));
        };
        getUsers();
    }, []);

    const handleEdit = (user) => {
        setSelectedUser(user);
        setEditOpen(true);
    };

    const handleClose = () => {
        setEditOpen(false);
        setSelectedUser(null);
    }

    // Define table columns
    const columns = [
        // { field: "user_id", headerName: "ID", width: 90 },
        { field: "name", headerName: "Name", flex: 1 },
        { field: "email", headerName: "Email", flex: 1 },
        { field: "user_role", headerName: "Role", flex: 1, valueGetter: (params) => params.role || "N/A" },
        { 
            field: "user_status", 
            headerName: "Status", 
            flex: 1, 
            renderCell: (params) => (
                <Chip 
                    label={params.row.user_status ? "Active" : "Terminated"} 
                    color={params.row.user_status ? "success" : "default"} 
                    variant={params.row.user_status ? "filled" : "outlined"}
                    size="small"
                    sx={{ fontWeight: 'bold' }}
                />
            )
        },
        {
            field: "actions",
            headerName: "Actions",
            width: 180,
            renderCell: (params) => (
                <Box display="flex" gap={1}>
                    <Tooltip title="View Logs">
                        <span>
                            <IconButton
                                color="info"
                                onClick={() => navigate(`/user_logs/${params.row.user_id}`)}
                                sx={{ backgroundColor: 'rgba(2, 136, 209, 0.08)' }}
                            >
                                <HistoryIcon fontSize="small" />
                            </IconButton>
                        </span>
                    </Tooltip>
                    <Tooltip title="Edit User">
                        <span>
                            <IconButton
                                color="primary"
                                onClick={() => handleEdit(params.row)}
                                disabled={params.row.user_status === false}
                                sx={{ backgroundColor: 'rgba(25, 118, 210, 0.08)' }}
                            >
                                <EditIcon fontSize="small" />
                            </IconButton>
                        </span>
                    </Tooltip>
                    <Tooltip title="Terminate User">
                        <span>
                            <IconButton
                                color="error"
                                onClick={() => handleDelete(params.row.user_id, setUsers)}
                                disabled={params.row.user_status === false || params.row.user_id === currentUserId}
                                sx={{ backgroundColor: 'rgba(211, 47, 47, 0.08)' }}
                            >
                                <BlockIcon fontSize="small" />
                            </IconButton>
                        </span>
                    </Tooltip>
                </Box>
            )
        }
    ];

    // console.log("Users state:", users); // Log the users state

    return (
        <Paper elevation={2} sx={{ height: 450, width: "100%", mt: 2, borderRadius: 2, overflow: 'hidden' }}>
            <DataGrid 
                rows={users} 
                columns={columns} 
                pageSize={5} 
                getRowId={(row) => row.user_id} 
                sx={{
                    border: 'none',
                    '& .MuiDataGrid-columnHeaders': {
                        backgroundColor: 'rgba(0, 0, 0, 0.04)',
                        borderBottom: '1px solid rgba(224, 224, 224, 1)'
                    },
                    '& .MuiDataGrid-row:hover': {
                        backgroundColor: 'rgba(0, 0, 0, 0.02)'
                    },
                    '& .MuiDataGrid-cell': {
                        borderBottom: '1px solid rgba(224, 224, 224, 0.5)'
                    }
                }}
            />
            <Etid_user_modal open={editOpen} onClose={handleClose} user={selectedUser} refreshUsers={fetch_users} />
        </Paper>
    );
};

export default User_table;