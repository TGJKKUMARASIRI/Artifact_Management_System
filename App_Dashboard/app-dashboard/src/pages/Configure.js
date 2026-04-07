import React, { useEffect, useState } from 'react';
import { Box, Grid, Paper, Typography, TextField, Button, IconButton, List, ListItem, ListItemText, ListItemSecondaryAction, Divider, Stack } from '@mui/material';
import { colors } from '../components/colors';
import Tooltip from '@mui/material/Tooltip';
import { useNavigate } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import MuseumIcon from '@mui/icons-material/Museum';
import swal from 'sweetalert2';

import {
    getCategories, createCategory, updateCategory
} from '../Services/categoryService';

import {
    getCollectionsByCategory, createCollection, updateCollection
} from '../Services/collectionService';

import {
    getObjectTypesByCollection, createObjectType, updateObjectType
} from '../Services/objectTypeService';

const Configure = () => {
    const token = localStorage.getItem('tokenApp');
    const navigate = useNavigate();

    // Categories
    const [categories, setCategories] = useState([]);
    const [loadingCategories, setLoadingCategories] = useState(false);
    const [selectedCategoryId, setSelectedCategoryId] = useState(null);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [editingCategoryId, setEditingCategoryId] = useState(null);
    const [editingCategoryName, setEditingCategoryName] = useState('');

    // Collections
    const [collections, setCollections] = useState([]);
    const [loadingCollections, setLoadingCollections] = useState(false);
    const [selectedCollectionId, setSelectedCollectionId] = useState(null);
    const [newCollectionName, setNewCollectionName] = useState('');
    const [editingCollectionId, setEditingCollectionId] = useState(null);
    const [editingCollectionName, setEditingCollectionName] = useState('');

    // Object Types
    const [objectTypes, setObjectTypes] = useState([]);
    const [loadingObjectTypes, setLoadingObjectTypes] = useState(false);
    const [newObjectTypeName, setNewObjectTypeName] = useState('');
    const [editingObjectTypeId, setEditingObjectTypeId] = useState(null);
    const [editingObjectTypeName, setEditingObjectTypeName] = useState('');

    useEffect(() => {
        loadCategories();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const loadCategories = async () => {
        try {
            setLoadingCategories(true);
            const data = await getCategories(token);
            setCategories(data);
        } catch (e) {
            console.error('Failed to load categories', e);
        } finally {
            setLoadingCategories(false);
        }
    };

    const handleSelectCategory = async (cat) => {
        setSelectedCategoryId(cat.catagory_id);
        setSelectedCollectionId(null);
        setObjectTypes([]);
        setLoadingCollections(true);
        try {
            const cols = await getCollectionsByCategory(cat.catagory_id, token);
            setCollections(cols);
        } catch (e) {
            console.error('Failed to load collections', e);
            setCollections([]);
        } finally {
            setLoadingCollections(false);
        }
    };

    const handleCreateCategory = async () => {
        if (!newCategoryName.trim()) return;
        try {
            const res = await createCategory(newCategoryName.trim(), token);
            if (res.catagory) {
                setCategories(prev => [res.catagory, ...prev]);
                setNewCategoryName('');
                swal.fire('Success', 'Category created', 'success');
            } else {
                swal.fire('Error', res.message || 'Failed');
            }
        } catch (e) {
            console.error(e);
            swal.fire('Error', 'Failed to create category', 'error');
        }
    };

    const handleStartEditCategory = (cat) => {
        setEditingCategoryId(cat.catagory_id);
        setEditingCategoryName(cat.catagory_name);
    };

    const handleSaveEditCategory = async (catId) => {
        if (!editingCategoryName.trim()) return;
        try {
            const res = await updateCategory({ catagory_id: catId, catagory_name: editingCategoryName.trim() }, token);
            if (res.catagory) {
                setCategories(prev => prev.map(c => c.catagory_id === catId ? res.catagory : c));
                setEditingCategoryId(null);
                setEditingCategoryName('');
                swal.fire('Success', 'Category updated', 'success');
            } else {
                swal.fire('Error', res.message || 'Failed');
            }
        } catch (e) {
            console.error(e);
            swal.fire('Error', 'Failed to update category', 'error');
        }
    };

    const handleDeleteCategory = async (catId) => {
        const confirm = await swal.fire({
            title: 'Are you sure?',
            text: 'This will mark the category as deleted.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, delete it!',
        });
        if (confirm.isConfirmed) {
            try {
                const res = await updateCategory({ catagory_id: catId, deleted: true }, token);
                if (res.catagory) {
                    setCategories(prev => prev.filter(c => c.catagory_id !== catId));
                    if (selectedCategoryId === catId) {
                        setSelectedCategoryId(null);
                        setCollections([]);
                        setObjectTypes([]);
                    }
                    swal.fire('Deleted', 'Category marked deleted', 'success');
                } else {
                    swal.fire('Error', res.message || 'Failed');
                }
            } catch (e) {
                console.error(e);
                swal.fire('Error', 'Failed to delete category', 'error');
            }
        }
    };

    // Collections handlers
    const handleCreateCollection = async () => {
        if (!selectedCategoryId) return swal.fire('Select Category', 'Please select a category first', 'warning');
        if (!newCollectionName.trim()) return;
        try {
            const res = await createCollection(newCollectionName.trim(), selectedCategoryId, token);
            if (res.collection) {
                setCollections(prev => [res.collection, ...prev]);
                setNewCollectionName('');
                swal.fire('Success', 'Collection created', 'success');
            } else {
                swal.fire('Error', res.message || 'Failed');
            }
        } catch (e) {
            console.error(e);
            swal.fire('Error', 'Failed to create collection', 'error');
        }
    };

    const handleStartEditCollection = (col) => {
        setEditingCollectionId(col.collection_id);
        setEditingCollectionName(col.collection_name);
    };

    const handleSaveEditCollection = async (colId) => {
        if (!editingCollectionName.trim()) return;
        try {
            const res = await updateCollection({ collection_id: colId, collection_name: editingCollectionName.trim(), catagory_id: selectedCategoryId }, token);
            if (res.collection) {
                setCollections(prev => prev.map(c => c.collection_id === colId ? res.collection : c));
                setEditingCollectionId(null);
                setEditingCollectionName('');
                swal.fire('Success', 'Collection updated', 'success');
            } else {
                swal.fire('Error', res.message || 'Failed');
            }
        } catch (e) {
            console.error(e);
            swal.fire('Error', 'Failed to update collection', 'error');
        }
    };

    const handleDeleteCollection = async (colId) => {
        const confirm = await swal.fire({
            title: 'Are you sure?',
            text: 'This will mark the collection as deleted.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, delete it!',
        });
        if (confirm.isConfirmed) {
            try {
                const res = await updateCollection({ collection_id: colId, deleted: true }, token);
                if (res.collection) {
                    setCollections(prev => prev.filter(c => c.collection_id !== colId));
                    if (selectedCollectionId === colId) {
                        setSelectedCollectionId(null);
                        setObjectTypes([]);
                    }
                    swal.fire('Deleted', 'Collection marked deleted', 'success');
                } else {
                    swal.fire('Error', res.message || 'Failed');
                }
            } catch (e) {
                console.error(e);
                swal.fire('Error', 'Failed to delete collection', 'error');
            }
        }
    };

    const handleSelectCollection = async (col) => { 
        setSelectedCollectionId(col.collection_id);
        setLoadingObjectTypes(true);
        try {
            const ots = await getObjectTypesByCollection(col.collection_id, token);
            setObjectTypes(ots);
        } catch (e) {
            console.error('Failed to load object types', e);
            setObjectTypes([]);
        } finally {
            setLoadingObjectTypes(false);
        }
    };

    // Object types handlers
    const handleCreateObjectType = async () => {
        if (!selectedCollectionId) return swal.fire('Select Collection', 'Please select a collection first', 'warning');
        if (!newObjectTypeName.trim()) return;
        try {
            const res = await createObjectType(newObjectTypeName.trim(), selectedCollectionId, token);
            if (res.object_type) {
                setObjectTypes(prev => [res.object_type, ...prev]);
                setNewObjectTypeName('');
                swal.fire('Success', 'Object Type created', 'success');
            } else {
                swal.fire('Error', res.message || 'Failed');
            }
        } catch (e) {
            console.error(e);
            swal.fire('Error', 'Failed to create object type', 'error');
        }
    };

    const handleStartEditObjectType = (ot) => {
        setEditingObjectTypeId(ot.object_type_id);
        setEditingObjectTypeName(ot.object_type_name);
    };

    const handleSaveEditObjectType = async (otId) => {
        if (!editingObjectTypeName.trim()) return;
        try {
            const res = await updateObjectType({ object_type_id: otId, object_type_name: editingObjectTypeName.trim(), collection_id: selectedCollectionId }, token);
            if (res.object_type) {
                setObjectTypes(prev => prev.map(o => o.object_type_id === otId ? res.object_type : o));
                setEditingObjectTypeId(null);
                setEditingObjectTypeName('');
                swal.fire('Success', 'Object Type updated', 'success');
            } else {
                swal.fire('Error', res.message || 'Failed');
            }
        } catch (e) {
            console.error(e);
            swal.fire('Error', 'Failed to update object type', 'error');
        }
    };

    const handleDeleteObjectType = async (otId) => {
        const confirm = await swal.fire({
            title: 'Are you sure?',
            text: 'This will mark the object type as deleted.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, delete it!',
        });
        if (confirm.isConfirmed) {
            try {
                const res = await updateObjectType({ object_type_id: otId, deleted: true }, token);
                if (res.object_type) {
                    setObjectTypes(prev => prev.filter(o => o.object_type_id !== otId));
                    swal.fire('Deleted', 'Object Type marked deleted', 'success');
                } else {
                    swal.fire('Error', res.message || 'Failed');
                }
            } catch (e) {
                console.error(e);
                swal.fire('Error', 'Failed to delete object type', 'error');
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
                            System Configuration
                        </Typography>
                        <Typography variant="caption" color={colors.textSecondary}>
                            Manage Categories, Collections, and Object Types hierarchy
                        </Typography>
                    </Box>
                </Stack>
                <Button 
                    variant="outlined" 
                    startIcon={<MuseumIcon />} 
                    onClick={() => navigate('/museum')}
                    sx={{ borderColor: colors.border, color: colors.primary, fontWeight: 'bold', bgcolor: 'white' }}
                >
                    Manage Museums
                </Button>
            </Paper>

            {/* MAIN CONTENT */}
            <Box sx={{ maxWidth: '1400px', mx: 'auto', p: 3, width: '100%', flex: 1 }}>
                <Grid container spacing={3} sx={{ height: '100%' }}>
                    
                    {/* Categories Column */}
                    <Grid item xs={12} md={4}>
                        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: `1px solid ${colors.border}`, height: '100%' }}>
                            <Typography variant="h6" color={colors.primary} fontWeight="bold" mb={2}>Categories</Typography>

                            <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
                                <TextField fullWidth size="small" variant="outlined" placeholder="New category name" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} />
                                <Button variant="contained" onClick={handleCreateCategory} sx={{ backgroundColor: colors.secondary, color: 'white', '&:hover': { backgroundColor: colors.secondaryDark }, minWidth: '80px' }}>Add</Button>
                            </Box>

                            <List sx={{ pt: 0 }}>
                                {categories.map(cat => (
                                    <ListItem
                                        key={cat.catagory_id}
                                        selected={selectedCategoryId === cat.catagory_id}
                                        button
                                        onClick={() => handleSelectCategory(cat)}
                                        sx={{
                                            backgroundColor: selectedCategoryId === cat.catagory_id ? 'rgba(212, 175, 55, 0.1)' : 'transparent',
                                            border: `1px solid ${selectedCategoryId === cat.catagory_id ? colors.secondary : 'transparent'}`,
                                            borderRadius: 2,
                                            mb: 1,
                                            '&:hover': { backgroundColor: selectedCategoryId === cat.catagory_id ? 'rgba(212, 175, 55, 0.15)' : colors.background }
                                        }}
                                    >
                                        {editingCategoryId === cat.catagory_id ? (
                                            <>
                                                <TextField size="small" variant="outlined" fullWidth value={editingCategoryName} onChange={(e) => setEditingCategoryName(e.target.value)} sx={{ mr: 8, bgcolor: 'white' }} />
                                                <ListItemSecondaryAction>
                                                    <IconButton size="small" onClick={() => handleSaveEditCategory(cat.catagory_id)} sx={{ color: 'success.main' }}><CheckIcon fontSize="small" /></IconButton>
                                                    <IconButton size="small" onClick={() => { setEditingCategoryId(null); setEditingCategoryName(''); }} sx={{ color: 'error.main' }}><CloseIcon fontSize="small" /></IconButton>
                                                </ListItemSecondaryAction>
                                            </>
                                        ) : (
                                            <>
                                                <ListItemText primary={cat.catagory_name} primaryTypographyProps={{ fontWeight: selectedCategoryId === cat.catagory_id ? 'bold' : 'normal', color: colors.textPrimary }} />
                                                <ListItemSecondaryAction>
                                                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleStartEditCategory(cat); }}><EditIcon fontSize="small" /></IconButton>
                                                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleDeleteCategory(cat.catagory_id); }}><DeleteIcon fontSize="small" /></IconButton>
                                                </ListItemSecondaryAction>
                                            </>
                                        )}
                                    </ListItem>
                                ))}
                            </List>
                        </Paper>
                    </Grid>

                    {/* Collections Column */}
                    <Grid item xs={12} md={4}>
                        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: `1px solid ${colors.border}`, height: '100%', opacity: selectedCategoryId ? 1 : 0.6 }}>
                            <Typography variant="h6" color={colors.primary} fontWeight="bold" mb={2}>Collections</Typography>

                            <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
                                <TextField fullWidth size="small" variant="outlined" placeholder={selectedCategoryId ? 'New collection name' : 'Select a category first'} value={newCollectionName} onChange={(e) => setNewCollectionName(e.target.value)} disabled={!selectedCategoryId} />
                                <Button variant="contained" onClick={handleCreateCollection} disabled={!selectedCategoryId} sx={{ backgroundColor: colors.secondary, color: 'white', '&:hover': { backgroundColor: colors.secondaryDark }, minWidth: '80px' }}>Add</Button>
                            </Box>

                            <List sx={{ pt: 0 }}>
                                {collections.length === 0 && selectedCategoryId && !loadingCollections && (
                                    <Typography variant="body2" color={colors.textSecondary} align="center" mt={2}>No collections found.</Typography>
                                )}
                                {collections.map(col => (
                                    <ListItem
                                        key={col.collection_id}
                                        selected={selectedCollectionId === col.collection_id}
                                        button
                                        onClick={() => handleSelectCollection(col)}
                                        sx={{
                                            backgroundColor: selectedCollectionId === col.collection_id ? 'rgba(212, 175, 55, 0.1)' : 'transparent',
                                            border: `1px solid ${selectedCollectionId === col.collection_id ? colors.secondary : 'transparent'}`,
                                            borderRadius: 2,
                                            mb: 1,
                                            '&:hover': { backgroundColor: selectedCollectionId === col.collection_id ? 'rgba(212, 175, 55, 0.15)' : colors.background }
                                        }}
                                    >
                                        {editingCollectionId === col.collection_id ? (
                                            <>
                                                <TextField size="small" variant="outlined" fullWidth value={editingCollectionName} onChange={(e) => setEditingCollectionName(e.target.value)} sx={{ mr: 8, bgcolor: 'white' }} />
                                                <ListItemSecondaryAction>
                                                    <IconButton size="small" onClick={() => handleSaveEditCollection(col.collection_id)} sx={{ color: 'success.main' }}><CheckIcon fontSize="small" /></IconButton>
                                                    <IconButton size="small" onClick={() => { setEditingCollectionId(null); setEditingCollectionName(''); }} sx={{ color: 'error.main' }}><CloseIcon fontSize="small" /></IconButton>
                                                </ListItemSecondaryAction>
                                            </>
                                        ) : (
                                            <>
                                                <ListItemText primary={col.collection_name} primaryTypographyProps={{ fontWeight: selectedCollectionId === col.collection_id ? 'bold' : 'normal', color: colors.textPrimary }} />
                                                <ListItemSecondaryAction>
                                                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleStartEditCollection(col); }}><EditIcon fontSize="small" /></IconButton>
                                                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleDeleteCollection(col.collection_id); }}><DeleteIcon fontSize="small" /></IconButton>
                                                </ListItemSecondaryAction>
                                            </>
                                        )}
                                    </ListItem>
                                ))}
                            </List>
                        </Paper>
                    </Grid>

                    {/* Object Types Column */}
                    <Grid item xs={12} md={4}>
                        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: `1px solid ${colors.border}`, height: '100%', opacity: selectedCollectionId ? 1 : 0.6 }}>
                            <Typography variant="h6" color={colors.primary} fontWeight="bold" mb={2}>Object Types</Typography>

                            <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
                                <TextField fullWidth size="small" variant="outlined" placeholder={selectedCollectionId ? 'New object type' : 'Select a collection first'} value={newObjectTypeName} onChange={(e) => setNewObjectTypeName(e.target.value)} disabled={!selectedCollectionId} />
                                <Button variant="contained" onClick={handleCreateObjectType} disabled={!selectedCollectionId} sx={{ backgroundColor: colors.secondary, color: 'white', '&:hover': { backgroundColor: colors.secondaryDark }, minWidth: '80px' }}>Add</Button>
                            </Box>

                            <List sx={{ pt: 0 }}>
                                {objectTypes.length === 0 && selectedCollectionId && !loadingObjectTypes && (
                                    <Typography variant="body2" color={colors.textSecondary} align="center" mt={2}>No object types found.</Typography>
                                )}
                                {objectTypes.map(ot => (
                                    <ListItem 
                                        key={ot.object_type_id} 
                                        sx={{ borderRadius: 2, mb: 1, '&:hover': { backgroundColor: colors.background } }}
                                    >
                                        {editingObjectTypeId === ot.object_type_id ? (
                                            <>
                                                <TextField size="small" variant="outlined" fullWidth value={editingObjectTypeName} onChange={(e) => setEditingObjectTypeName(e.target.value)} sx={{ mr: 8, bgcolor: 'white' }} />
                                                <ListItemSecondaryAction>
                                                    <IconButton size="small" onClick={() => handleSaveEditObjectType(ot.object_type_id)} sx={{ color: 'success.main' }}><CheckIcon fontSize="small" /></IconButton>
                                                    <IconButton size="small" onClick={() => { setEditingObjectTypeId(null); setEditingObjectTypeName(''); }} sx={{ color: 'error.main' }}><CloseIcon fontSize="small" /></IconButton>
                                                </ListItemSecondaryAction>
                                            </>
                                        ) : (
                                            <>
                                                <ListItemText primary={ot.object_type_name} primaryTypographyProps={{ color: colors.textPrimary }} />
                                                <ListItemSecondaryAction>
                                                    <IconButton size="small" onClick={() => handleStartEditObjectType(ot)}><EditIcon fontSize="small" /></IconButton>
                                                    <IconButton size="small" onClick={() => handleDeleteObjectType(ot.object_type_id)}><DeleteIcon fontSize="small" /></IconButton>
                                                </ListItemSecondaryAction>
                                            </>
                                        )}
                                    </ListItem>
                                ))}
                            </List>
                        </Paper>
                    </Grid>

                </Grid>
            </Box>
        </Box>
    );
};

export default Configure;