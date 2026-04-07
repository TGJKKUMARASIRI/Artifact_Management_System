import { useState, useEffect } from "react";
import {
    Modal,
    Box,
    TextField,
    Button,
    MenuItem,
    IconButton,
    Chip,
    Menu,
    FormControl,
    FormHelperText,
    InputLabel,
    Typography,
    Divider,
    Stack
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import SecurityIcon from "@mui/icons-material/Security";
import Swal from "sweetalert2";
import { createUserRole } from "./create_user_role_api";

const ALL_PERMISSIONS = [
    "artifact_view",
    "artifact_edit",
    "artifact_delete",
    "account_view",
    "account_edit",
    "account_terminate",
    "user_role_manage"
];

const CreateUserRoleModal = ({ open, onClose }) => {
    const [formData, setFormData] = useState({
        role: "",
        permissions: []
    });

    const [errors, setErrors] = useState({
        role: "",
        permissions: ""
    });

    const [anchorEl, setAnchorEl] = useState(null);
    const menuOpen = Boolean(anchorEl);

    // Reset form when closing
    useEffect(() => {
        if (!open) {
            setFormData({ role: "", permissions: [] });
            setErrors({ role: "", permissions: "" });
        }
    }, [open]);

    const handleOpenPermissionMenu = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClosePermissionMenu = () => {
        setAnchorEl(null);
    };

    const addPermission = (perm) => {
        if (!formData.permissions.includes(perm)) {
            setFormData({
                ...formData,
                permissions: [...formData.permissions, perm]
            });
        }
        handleClosePermissionMenu();
    };

    const removePermission = (perm) => {
        setFormData({
            ...formData,
            permissions: formData.permissions.filter((p) => p !== perm)
        });
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.role.trim()) newErrors.role = "Role name is required";
        if (formData.permissions.length === 0)
            newErrors.permissions = "Select at least one permission";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validateForm()) return;

        const payload = {
            role: formData.role,
            permissions: formData.permissions.join(",")
        };

        try {
            await createUserRole(payload);

            onClose();

            Swal.fire({
                title: "Success!",
                text: "User role created successfully.",
                icon: "success",
                confirmButtonColor: "#28a745"
            }).then(() => window.location.reload());
        } catch (error) {
            console.error("Error creating role:", error);
            onClose();

            Swal.fire({
                title: "Error!",
                text: error.response?.data?.message || "Failed to create role.",
                icon: "error",
                confirmButtonColor: "#d33"
            });
        }
    };

    return (
        <Modal open={open} onClose={onClose}>
            <Box
                sx={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    width: 450,
                    bgcolor: "white",
                    borderRadius: 3,
                    boxShadow: 24,
                    overflow: 'hidden'
                }}
            >
                {/* Header Side */}
                <Box sx={{ bgcolor: 'rgba(104, 112, 250, 0.08)', px: 3, py: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <SecurityIcon sx={{ color: '#6870fa' }} />
                        <Typography variant="h6" fontWeight="bold">Create New Role</Typography>
                    </Box>
                    <IconButton onClick={onClose} size="small">
                        <CloseIcon />
                    </IconButton>
                </Box>
                <Divider />

                <Box sx={{ p: 3 }}>
                    <Stack spacing={2.5}>
                        {/* ROLE NAME */}
                        <TextField
                            fullWidth
                            size="small"
                            label="Role Name"
                            name="role"
                            value={formData.role}
                            onChange={(e) =>
                                setFormData({ ...formData, role: e.target.value })
                            }
                            error={!!errors.role}
                            helperText={errors.role}
                        />

                        {/* PERMISSIONS SECTION */}
                        <FormControl fullWidth error={!!errors.permissions}>
                            <Typography variant="caption" color="text.secondary" fontWeight="bold" sx={{ mb: 1 }}>
                                Assign Permissions
                            </Typography>
                            <Box
                                sx={{
                                    display: "flex",
                                    flexWrap: "wrap",
                                    gap: 1,
                                    p: 1.5,
                                    border: "1px solid",
                                    borderColor: errors.permissions ? 'error.main' : 'rgba(0,0,0,0.23)',
                                    borderRadius: 1,
                                    minHeight: 80,
                                    alignItems: "flex-start",
                                    '&:hover': {
                                        borderColor: errors.permissions ? 'error.main' : 'rgba(0,0,0,0.87)'
                                    }
                                }}
                            >
                                {/* Selected chips */}
                                {formData.permissions.map((perm) => (
                                    <Chip
                                        key={perm}
                                        label={perm}
                                        onDelete={() => removePermission(perm)}
                                        deleteIcon={<CloseIcon />}
                                        size="small"
                                        sx={{ bgcolor: 'rgba(104, 112, 250, 0.1)', color: '#6870fa', fontWeight: 'bold' }}
                                    />
                                ))}

                                {/* + ADD BUTTON */}
                                <IconButton 
                                    size="small" 
                                    onClick={handleOpenPermissionMenu}
                                    sx={{ bgcolor: 'rgba(0,0,0,0.04)', borderRadius: 1 }}
                                >
                                    <AddIcon fontSize="small" />
                                </IconButton>

                                {/* MENU LIST */}
                                <Menu anchorEl={anchorEl} open={menuOpen} onClose={handleClosePermissionMenu}>
                                    {ALL_PERMISSIONS.map((perm) => (
                                        <MenuItem
                                            key={perm}
                                            onClick={() => addPermission(perm)}
                                            disabled={formData.permissions.includes(perm)}
                                            sx={{ fontSize: '0.9rem' }}
                                        >
                                            {perm}
                                        </MenuItem>
                                    ))}
                                </Menu>
                            </Box>

                            {errors.permissions && <FormHelperText>{errors.permissions}</FormHelperText>}
                        </FormControl>
                    </Stack>
                </Box>

                {/* ACTIONS */}
                <Box sx={{ p: 3, pt: 0, display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
                    <Button onClick={onClose} variant="outlined" color="inherit" sx={{ textTransform: 'none', borderRadius: 2 }}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        variant="contained"
                        sx={{ 
                            textTransform: 'none', 
                            borderRadius: 2, 
                            fontWeight: 'bold',
                            bgcolor: '#6870fa',
                            '&:hover': { bgcolor: '#5158c5' } 
                        }}
                    >
                        Create Role
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
};

export default CreateUserRoleModal;
