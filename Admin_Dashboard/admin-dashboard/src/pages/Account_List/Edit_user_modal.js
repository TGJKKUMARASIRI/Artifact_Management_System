import { useEffect, useState, useMemo } from 'react';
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
} from '@mui/material';
import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";
import axios from 'axios';
import host from '../../context/config';
import { fetchUserRoles } from '../Role_list/get_user_roles_api';
import Swal from 'sweetalert2';

/**
 * Edit User Modal with validation and robust change detection.
 *
 * Props:
 *  - open: boolean
 *  - onClose: function
 *  - user: object (the user to edit; may be null while loading)
 *  - refreshUsers: optional function to refresh list after success
 */
const Etid_user_modal = ({ open, onClose, user, refreshUsers }) => {
    const [formData, setFormdata] = useState({ name: '', email: '', role_id: '' });
    const [origData, setOrigData] = useState({ name: '', email: '', role_id: '' }); // snapshot for change detection
    const [roles, setRoles] = useState([]);
    const [errors, setErrors] = useState({ name: '', email: '', role_id: '' });
    const [submitting, setSubmitting] = useState(false);

    // load roles once
    useEffect(() => {
        const loadRoles = async () => {
            try {
                const rolesData = await fetchUserRoles();
                setRoles(rolesData || []);
            } catch (err) {
                console.error('Failed to load roles', err);
            }
        };
        loadRoles();
    }, []);

    // When `user` changes (or modal opens), populate form and snapshot
    useEffect(() => {
        if (user) {
            const normalized = {
                name: user.name ?? '',
                email: user.email ?? '',
                // keep role_id as number if provided, otherwise empty string
                role_id: user.role_id ?? ''
            };
            setFormdata(normalized);
            setOrigData(normalized);
            setErrors({ name: '', email: '', role_id: '' });
        } else {
            // if no user provided, clear
            setFormdata({ name: '', email: '', role_id: '' });
            setOrigData({ name: '', email: '', role_id: '' });
            setErrors({ name: '', email: '', role_id: '' });
        }
    }, [user, open]);

    // validation helpers
    const validateEmail = (email) => {
        if (typeof email !== 'string') return false;
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    };

    // validate single field on change
    const validateField = (name, value) => {
        if (name === 'role_id') {
            return value ? '' : 'Please select a role';
        }

        const strVal = typeof value === 'string' ? value.trim() : '';
        if (!strVal) return 'This field is required';
        if (name === 'email' && !validateEmail(strVal)) return 'Invalid email format';
        return '';
    };

    // handle change
    const handleChange = (e) => {
        const { name } = e.target;
        // Select components pass value as number or string; keep it as-is
        const value = e.target.value;

        setFormdata((prev) => ({ ...prev, [name]: value }));

        // validate this field live
        const err = validateField(name, value);
        setErrors((prev) => ({ ...prev, [name]: err }));
    };

    // final validation before submit
    const validateAll = () => {
        const newErrors = {};
        newErrors.name = validateField('name', formData.name);
        newErrors.email = validateField('email', formData.email);
        newErrors.role_id = validateField('role_id', formData.role_id);

        // remove empty strings
        Object.keys(newErrors).forEach((k) => {
            if (!newErrors[k]) delete newErrors[k];
        });

        setErrors((prev) => ({ ...prev, ...newErrors }));
        return Object.keys(newErrors).length === 0;
    };

    // robust change detection:
    // compare formData vs origData; treat numeric/string differences carefully
    const isChanged = useMemo(() => {
        if (!origData) return false;
        const a = origData;
        const b = formData;

        // compare name/email trimmed strings
        if ((a.name ?? '').trim() !== (b.name ?? '').trim()) return true;
        if ((a.email ?? '').trim() !== (b.email ?? '').trim()) return true;

        // compare role_id — coerce both to string for stable comparison
        const aRole = a.role_id === undefined || a.role_id === null ? '' : String(a.role_id);
        const bRole = b.role_id === undefined || b.role_id === null ? '' : String(b.role_id);
        if (aRole !== bRole) return true;

        return false;
    }, [origData, formData]);

    // whether form currently valid (live)
    const isValid = useMemo(() => {
        // quick checks (do not set errors here)
        if (!formData.name || !String(formData.name).trim()) return false;
        if (!formData.email || !String(formData.email).trim()) return false;
        if (!validateEmail(String(formData.email).trim())) return false;
        if (!formData.role_id) return false;
        return true;
    }, [formData]);

    const handleSubmit = async () => {
        // prevent double submit
        if (submitting) return;

        // final validation
        if (!validateAll()) return;

        setSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            await axios.post(
                `${host}/api/${user.user_id}`,
                {
                    name: String(formData.name).trim(),
                    email: String(formData.email).trim(),
                    role_id: formData.role_id
                },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            // Close modal immediately (clean UI) and refresh list
            onClose();

            // then show success popup
            await Swal.fire({
                title: 'Updated!',
                text: 'User has been updated successfully.',
                icon: 'success',
                confirmButtonText: 'OK',
                confirmButtonColor: '#28a745', // green button
                allowOutsideClick: false,      // prevent closing by clicking outside
                allowEscapeKey: false          // prevent closing with Escape
            }).then((result) => {
                if (result.isConfirmed) {
                    window.location.reload();
                }
            });


            // optional: reload if you still want
            // window.location.reload();
        } catch (error) {
            console.error('An error occurred while submitting:', error);
            onClose();

            // keep modal open so user can correct — show error
            await Swal.fire({
                title: 'Error!',
                text: (error?.response?.data?.message) || 'An error occurred. Please try again.',
                icon: 'error',
                confirmButtonColor: '#d33'
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal open={open} onClose={onClose}>
            <Box
                sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 450,
                    bgcolor: 'white',
                    borderRadius: 3,
                    boxShadow: 24,
                    overflow: 'hidden'
                }}
            >
                {/* Header Side */}
                <Box sx={{ bgcolor: 'rgba(104, 112, 250, 0.08)', px: 3, py: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <EditIcon sx={{ color: '#6870fa' }} />
                        <Typography variant="h6" fontWeight="bold">Edit User Details</Typography>
                    </Box>
                    <IconButton onClick={onClose} size="small">
                        <CloseIcon />
                    </IconButton>
                </Box>
                <Divider />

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
                            helperText={errors.name || ''}
                        />

                        <TextField
                            fullWidth
                            size="small"
                            label="Email Address"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            error={!!errors.email}
                            helperText={errors.email || ''}
                        />

                        <FormControl fullWidth size="small" error={!!errors.role_id}>
                            <InputLabel>User Role</InputLabel>
                            <Select name="role_id" value={formData.role_id} onChange={handleChange} label="User Role">
                                {roles.map((role) => (
                                    <MenuItem key={role.user_role_id} value={role.user_role_id}>
                                        {role.role}
                                    </MenuItem>
                                ))}
                            </Select>
                            <FormHelperText>{errors.role_id || ''}</FormHelperText>
                        </FormControl>
                    </Stack>
                </Box>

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
                        {submitting ? 'Updating...' : 'Update User'}
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
};

export default Etid_user_modal;
