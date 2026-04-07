import React, { useEffect, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { fetchUserRoles } from "./get_user_roles_api";
import { Box, Button, Chip, IconButton, Tooltip, Paper } from "@mui/material";
import { Edit as EditIcon } from "@mui/icons-material";
import UpdateUserRoleModal from "./Edit_user_role_modal";

const Role_table = () => {
    const [userRoles, setUserRoles] = useState([]);
    const [selectedRole, setSelectedRole] = useState(null);
    const [openEdit, setOpenEdit] = useState(false);

    useEffect(() => {
        const getUserRoles = async () => {
            const data = await fetchUserRoles();
            setUserRoles(data);
        };
        getUserRoles();
    }, []);

    const handleOpenEdit = (row) => {
        setSelectedRole(row);
        setOpenEdit(true);
    };

    const handleCloseEdit = () => {
        setOpenEdit(false);
        setSelectedRole(null);
    };

    // Refresh roles after update
    const refreshRoles = async () => {
        const data = await fetchUserRoles();
        setUserRoles(data);
    };

    const columns = [
        { field: "user_role_id", headerName: "ID", width: 90 },
        { field: "role", headerName: "Role", flex: 1 },

        {
            field: "permissions",
            headerName: "Permissions",
            flex: 1,
            renderCell: (params) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, py: 1 }}>
                    {params.value.split(",").map((permission, index) => (
                        <Chip key={index} label={permission.trim()} size="small" variant="outlined" sx={{ fontWeight: 500, fontSize: '0.75rem', borderColor: '#6870fa', color: '#6870fa' }} />
                    ))}
                </Box>
            ),
        },

        // ⭐ NEW EDIT BUTTON COLUMN
        {
            field: "actions",
            headerName: "Actions",
            width: 120,
            sortable: false,
            renderCell: (params) => (
                <Tooltip title="Edit Role">
                    <span>
                        <IconButton
                            color="primary"
                            onClick={() => handleOpenEdit(params.row)}
                            disabled={params.row.role === "Admin"}
                            sx={{ backgroundColor: 'rgba(25, 118, 210, 0.08)' }}
                        >
                            <EditIcon fontSize="small" />
                        </IconButton>
                    </span>
                </Tooltip>
            ),
        },
    ];

    return (
        <>
            <Paper elevation={2} sx={{ width: "100%", mt: 2, borderRadius: 2, overflow: 'hidden' }}>
                <DataGrid
                    rows={userRoles}
                    columns={columns}
                    pageSize={5}
                    getRowId={(row) => row.user_role_id}
                    autoHeight
                    getRowHeight={() => "auto"}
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
                            padding: "6px 10px",
                            borderBottom: '1px solid rgba(224, 224, 224, 0.5)'
                        }
                    }}
                />
            </Paper>

            {/* ⭐ EDIT MODAL */}
            <UpdateUserRoleModal
                open={openEdit}
                onClose={handleCloseEdit}
                roleData={selectedRole}
                refreshRoles={refreshRoles}
            />
        </>
    );
};

export default Role_table;
