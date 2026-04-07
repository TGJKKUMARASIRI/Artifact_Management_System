import { useEffect, useState, useMemo } from "react";
import {
    Modal,
    Box,
    TextField,
    Button,
    Menu,
    MenuItem,
    Chip,
    IconButton,
    FormControl,
    FormHelperText,
    InputLabel,
    Typography,
    Divider,
    Stack
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";
import axios from "axios";
import Swal from "sweetalert2";
import host from "../../context/config";

// Define all available permissions
const ALL_PERMISSIONS = [
    "artifact_view",
    "artifact_edit",
    "artifact_delete",
    "account_view",
    "account_edit",
    "account_terminate",
    "user_role_manage"
];

const UpdateUserRoleModal = ({ open, onClose, roleData, refreshRoles }) => {
    const [formData, setFormData] = useState({
        id: "",
        role: "",
        permissions: []
    });

    const [origData, setOrigData] = useState({
        id: "",
        role: "",
        permissions: []
    });

    const [errors, setErrors] = useState({});
    const [anchorEl, setAnchorEl] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const menuOpen = Boolean(anchorEl);

    // When roleData changes (or modal opens), populate fields
    useEffect(() => {
        if (roleData) {
            const parsedPermissions = roleData.permissions
                ? roleData.permissions.split(",")
                : [];

            const normalized = {
                id: roleData.id,
                role: roleData.role || "",
                permissions: parsedPermissions
            };

            setFormData(normalized);
            setOrigData(normalized);
            setErrors({});
        }
    }, [roleData, open]);

    const openPermissionMenu = (e) => setAnchorEl(e.currentTarget);
    const closePermissionMenu = () => setAnchorEl(null);

    const addPermission = (perm) => {
        if (!formData.permissions.includes(perm)) {
            setFormData((prev) => ({
                ...prev,
                permissions: [...prev.permissions, perm]
            }));
        }
        closePermissionMenu();
    };

    const removePermission = (perm) => {
        setFormData((prev) => ({
            ...prev,
            permissions: prev.permissions.filter((p) => p !== perm)
        }));
    };

    // Validation
    const validateField = (name, value) => {
        if (name === "role" && !value.trim()) return "Role name is required";
        if (name === "permissions" && value.length === 0)
            return "Select at least one permission";
        return "";
    };

    const validateAll = () => {
        const newErrors = {};

        newErrors.role = validateField("role", formData.role);
        newErrors.permissions = validateField("permissions", formData.permissions);

        Object.keys(newErrors).forEach((k) => {
            if (!newErrors[k]) delete newErrors[k];
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Detect real changes
    const isChanged = useMemo(() => {
        if (!origData) return false;

        if (origData.role.trim() !== formData.role.trim()) return true;

        const a = origData.permissions.sort().join(",");
        const b = formData.permissions.sort().join(",");
        return a !== b;
    }, [origData, formData]);

    const isValid = useMemo(() => {
        if (!formData.role.trim()) return false;
        if (formData.permissions.length === 0) return false;
        return true;
    }, [formData]);

    const handleSubmit = async () => {
        if (submitting) return;
        if (!validateAll()) return;

        setSubmitting(true);
        const payload = {
            id: roleData.user_role_id,
            role: formData.role.trim(),
            permissions: formData.permissions.join(",")
        };

        try {
            const token = localStorage.getItem("token");

            await axios.post(`${host}/api/user_roles/update`, payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            onClose();

            await Swal.fire({
                title: "Updated!",
                text: "User role updated successfully.",
                icon: "success",
                confirmButtonColor: "#28a745"
            }).then(() => {
                refreshRoles?.();
                window.location.reload();
            });

        } catch (error) {
            console.error("Error updating role:", error);
            onClose();

            Swal.fire({
                title: "Error!",
                text:
                    error.response?.data?.message ||
                    "Failed to update the user role.",
                icon: "error",
                confirmButtonColor: "#d33"
            });
        } finally {
            setSubmitting(false);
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
                        <EditIcon sx={{ color: '#6870fa' }} />
                        <Typography variant="h6" fontWeight="bold">Edit User Role</Typography>
                    </Box>
                    <IconButton onClick={onClose} size="small">
                        <CloseIcon />
                    </IconButton>
                </Box>
                <Divider />

                <Box sx={{ p: 3 }}>
                    <Stack spacing={2.5}>
                        {/* Role Name */}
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

                        {/* Permissions */}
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

                                <IconButton 
                                    size="small" 
                                    onClick={openPermissionMenu}
                                    sx={{ bgcolor: 'rgba(0,0,0,0.04)', borderRadius: 1 }}
                                >
                                    <AddIcon fontSize="small" />
                                </IconButton>

                                <Menu
                                    anchorEl={anchorEl}
                                    open={menuOpen}
                                    onClose={closePermissionMenu}
                                >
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

                {/* Submit Button */}
                <Box sx={{ p: 3, pt: 0, display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
                    <Button onClick={onClose} variant="outlined" color="inherit" sx={{ textTransform: 'none', borderRadius: 2 }}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        variant="contained"
                        disabled={!isChanged || !isValid || submitting}
                        sx={{ 
                            textTransform: 'none', 
                            borderRadius: 2, 
                            fontWeight: 'bold',
                            bgcolor: '#6870fa',
                            '&:hover': { bgcolor: '#5158c5' } 
                        }}
                    >
                        {submitting ? "Updating..." : "Update Role"}
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
};

export default UpdateUserRoleModal;
