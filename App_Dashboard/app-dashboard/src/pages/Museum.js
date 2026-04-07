import React, { useEffect, useState } from 'react';
import { Box, Paper, Typography, TextField, Button, List, ListItem, ListItemText, ListItemSecondaryAction, IconButton, Divider, Stack } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { colors } from '../components/colors';
import Tooltip from '@mui/material/Tooltip';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import swal from 'sweetalert2';
import { getMuseums, createMuseum, updateMuseum } from '../Services/museumService';

const Museum = () => {
    const token = localStorage.getItem('tokenApp');
    const navigate = useNavigate();

    const [museums, setMuseums] = useState([]);
    const [loading, setLoading] = useState(false);
    const [newMuseumName, setNewMuseumName] = useState('');
    const [editingMuseumId, setEditingMuseumId] = useState(null);
    const [editingMuseumName, setEditingMuseumName] = useState('');

    useEffect(() => {
        loadMuseums();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const loadMuseums = async () => {
        try {
            setLoading(true);
            const data = await getMuseums(token);
            setMuseums(data);
        } catch (e) {
            console.error('Failed to load museums', e);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateMuseum = async () => {
        if (!newMuseumName.trim()) return;
        try {
            const res = await createMuseum(newMuseumName.trim(), token);
            if (res.museum) {
                setMuseums(prev => [res.museum, ...prev]);
                setNewMuseumName('');
                swal.fire('Success', 'Museum created', 'success');
            } else {
                swal.fire('Error', res.message || 'Failed');
            }
        } catch (e) {
            console.error(e);
            swal.fire('Error', 'Failed to create museum', 'error');
        }
    };

    const handleStartEditMuseum = (m) => {
        setEditingMuseumId(m.museum_id);
        setEditingMuseumName(m.museum_name);
    };

    const handleSaveEditMuseum = async (id) => {
        if (!editingMuseumName.trim()) return;
        try {
            const res = await updateMuseum({ museum_id: id, museum_name: editingMuseumName.trim() }, token);
            if (res.museum) {
                setMuseums(prev => prev.map(m => m.museum_id === id ? res.museum : m));
                setEditingMuseumId(null);
                setEditingMuseumName('');
                swal.fire('Success', 'Museum updated', 'success');
            } else {
                swal.fire('Error', res.message || 'Failed');
            }
        } catch (e) {
            console.error(e);
            swal.fire('Error', 'Failed to update museum', 'error');
        }
    };

    const handleDeleteMuseum = async (id) => {
        const confirm = await swal.fire({
            title: 'Are you sure?',
            text: 'This will mark the museum as deleted.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, delete it!',
        });
        if (confirm.isConfirmed) {
            try {
                const res = await updateMuseum({ museum_id: id, deleted: true }, token);
                if (res.museum) {
                    setMuseums(prev => prev.filter(m => m.museum_id !== id));
                    swal.fire('Deleted', 'Museum marked deleted', 'success');
                } else {
                    swal.fire('Error', res.message || 'Failed');
                }
            } catch (e) {
                console.error(e);
                swal.fire('Error', 'Failed to delete museum', 'error');
            }
        }
    };

    // --- RENDER ---
    return (
        <Box sx={{ backgroundColor: '#F8FAFC', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

            {/* STICKY HEADER BAR */}
            <Paper 
                elevation={1} 
                sx={{ 
                    p: 2, 
                    position: 'sticky', 
                    top: 0, 
                    zIndex: 100, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    borderBottom: `1px solid ${colors.border}`,
                    borderRadius: 0
                }}
            >
                <Stack direction="row" spacing={2} alignItems="center">
                    <IconButton onClick={() => navigate(-1)} sx={{ border: `1px solid ${colors.border}` }}>
                        <ArrowBackIcon />
                    </IconButton>
                    <Box>
                        <Typography variant="h6" fontWeight="bold" color={colors.textPrimary}>
                            Manage Museums
                        </Typography>
                        <Typography variant="caption" color={colors.textSecondary}>
                            Add, edit, or remove museum branches from the system
                        </Typography>
                    </Box>
                </Stack>
            </Paper>

            {/* MAIN CONTENT */}
            <Box sx={{ maxWidth: '800px', mx: 'auto', p: 3, width: '100%', flex: 1, mt: 2 }}>
                <Paper elevation={0} sx={{ p: 4, borderRadius: 3, border: `1px solid ${colors.border}` }}>
                    <Typography variant="h6" color={colors.primary} fontWeight="bold" mb={3}>
                        Museum Directory
                    </Typography>

                    {/* Add New Input */}
                    <Box sx={{ display: 'flex', gap: 2, mb: 4 }}>
                        <TextField 
                            fullWidth 
                            size="small" 
                            variant="outlined"
                            placeholder="Enter new museum name..." 
                            value={newMuseumName} 
                            onChange={(e) => setNewMuseumName(e.target.value)} 
                        />
                        <Button 
                            variant="contained" 
                            onClick={handleCreateMuseum} 
                            sx={{ backgroundColor: colors.secondary, color: 'white', '&:hover': { backgroundColor: colors.secondaryDark }, px: 4 }} 
                            startIcon={<AddIcon />}
                        >
                            Add
                        </Button>
                    </Box>

                    <Divider sx={{ mb: 2 }} />

                    {/* Museum List */}
                    <List>
                        {museums.length === 0 && !loading && (
                            <Typography variant="body2" color={colors.textSecondary} align="center" mt={4}>
                                No museums found. Add one above.
                            </Typography>
                        )}
                        {museums.map(m => (
                            <ListItem 
                                key={m.museum_id} 
                                sx={{ 
                                    borderRadius: 2, 
                                    mb: 1, 
                                    border: `1px solid transparent`,
                                    '&:hover': { backgroundColor: colors.background, borderColor: colors.border } 
                                }}
                            >
                                {editingMuseumId === m.museum_id ? (
                                    <>
                                        <TextField 
                                            size="small" 
                                            variant="outlined" 
                                            fullWidth 
                                            value={editingMuseumName} 
                                            onChange={(e) => setEditingMuseumName(e.target.value)} 
                                            sx={{ mr: 8, bgcolor: 'white' }} 
                                        />
                                        <ListItemSecondaryAction>
                                            <IconButton size="small" onClick={() => handleSaveEditMuseum(m.museum_id)} sx={{ color: 'success.main' }}>
                                                <CheckIcon fontSize="small" />
                                            </IconButton>
                                            <IconButton size="small" onClick={() => { setEditingMuseumId(null); setEditingMuseumName(''); }} sx={{ color: 'error.main' }}>
                                                <CloseIcon fontSize="small" />
                                            </IconButton>
                                        </ListItemSecondaryAction>
                                    </>
                                ) : (
                                    <>
                                        <ListItemText 
                                            primary={m.museum_name} 
                                            primaryTypographyProps={{ color: colors.textPrimary, fontWeight: 500 }} 
                                        />
                                        <ListItemSecondaryAction>
                                            <Tooltip title="Edit" arrow>
                                                <IconButton size="small" onClick={() => handleStartEditMuseum(m)}>
                                                    <EditIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Delete" arrow>
                                                <IconButton size="small" onClick={() => handleDeleteMuseum(m.museum_id)}>
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </ListItemSecondaryAction>
                                    </>
                                )}
                            </ListItem>
                        ))}
                    </List>
                </Paper>
            </Box>
        </Box>
    );
};

export default Museum;