import { useState, useEffect } from "react";
import {
    Modal,
    Box,
    TextField,
    Button,
    MenuItem,
    Select,
    InputLabel,
    FormControl,
    FormHelperText,
    Typography,
    Divider,
    Stack,
    IconButton
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
    import { createUser } from "./create_user_api";
import { fetchUserRoles } from "../Role_list/get_user_roles_api";
import Swal from "sweetalert2";

const CreateUserModal = ({ open, onClose }) => {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role_id: ""
    });

    const [errors, setErrors] = useState({
        name: "",
        email: "",
        password: "",
        role_id: ""
    });

    const [roles, setRoles] = useState([]);

    useEffect(() => {
        const loadRoles = async () => {
            const rolesData = await fetchUserRoles();
            setRoles(rolesData);
        };
        loadRoles();
    }, []);

    // Reset form & errors when modal closes
    useEffect(() => {
        if (!open) {
            setFormData({ name: "", email: "", password: "", role_id: "" });
            setErrors({ name: "", email: "", password: "", role_id: "" });
        }
    }, [open]);

    // Email validation
    const validateEmail = (email) => {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({ ...formData, [name]: value });

        // Role validation (value is number or string, no trim)
        if (name === "role_id") {
            if (!value) {
                setErrors((prev) => ({ ...prev, role_id: "Please select a role" }));
            } else {
                setErrors((prev) => ({ ...prev, role_id: "" }));
            }
            return;
        }

        // Safe check: only string inputs should use trim()
        const val = typeof value === "string" ? value.trim() : "";

        // Required text fields
        if (!val) {
            setErrors((prev) => ({ ...prev, [name]: "This field is required" }));
        } else {
            setErrors((prev) => ({ ...prev, [name]: "" }));
        }

        // Email validation
        if (name === "email" && val !== "") {
            if (!validateEmail(val)) {
                setErrors((prev) => ({ ...prev, email: "Invalid email format" }));
            } else {
                setErrors((prev) => ({ ...prev, email: "" }));
            }
        }
    };

    const isFormValid = () => {
        const newErrors = {};

        if (!formData.name.trim()) newErrors.name = "This field is required";

        if (!formData.email.trim()) newErrors.email = "This field is required";
        else if (!validateEmail(formData.email))
            newErrors.email = "Invalid email format";

        if (!formData.password.trim())
            newErrors.password = "This field is required";

        if (!formData.role_id)
            newErrors.role_id = "Please select a role";

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!isFormValid()) return;

        try {
            await createUser(formData);
            onClose();

            Swal.fire({
                title: "Success!",
                text: "The user has been created successfully.",
                icon: "success",
                confirmButtonText: "OK",
                confirmButtonColor: "#28a745",
                allowOutsideClick: false
            }).then(() => window.location.reload());
        } catch (error) {
            console.error("Failed to create user:", error);
            onClose();

            Swal.fire({
                title: "Error!",
                text: error.response?.data?.message || "An error occurred while creating the user.",
                icon: "error",
                confirmButtonText: "OK",
                confirmButtonColor: "#dc3545"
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
                        <PersonAddIcon sx={{ color: '#6870fa' }} />
                        <Typography variant="h6" fontWeight="bold">Create New User</Typography>
                    </Box>
                    <IconButton onClick={onClose} size="small">
                        <CloseIcon />
                    </IconButton>
                </Box>
                <Divider />

                {/* Form fields */}
                <Box sx={{ p: 3 }}>
                    <Stack spacing={2.5}>
                        <TextField
                            fullWidth
                            size="small"
                            label="Full Name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            error={!!errors.name}
                            helperText={errors.name}
                        />

                        <TextField
                            fullWidth
                            size="small"
                            label="Email Address"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            error={!!errors.email}
                            helperText={errors.email}
                        />

                        <TextField
                            fullWidth
                            size="small"
                            label="Password"
                            name="password"
                            type="password"
                            value={formData.password}
                            onChange={handleChange}
                            error={!!errors.password}
                            helperText={errors.password}
                        />

                        <FormControl
                            fullWidth
                            size="small"
                            error={!!errors.role_id}
                        >
                            <InputLabel>User Role</InputLabel>
                            <Select
                                name="role_id"
                                value={formData.role_id}
                                onChange={handleChange}
                                label="User Role"
                            >
                                {roles.map((role) => (
                                    <MenuItem
                                        key={role.user_role_id}
                                        value={role.user_role_id}
                                    >
                                        {role.role}
                                    </MenuItem>
                                ))}
                            </Select>
                            <FormHelperText>{errors.role_id}</FormHelperText>
                        </FormControl>
                    </Stack>
                </Box>

                {/* Actions */}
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
                        Create User
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
};

export default CreateUserModal;
