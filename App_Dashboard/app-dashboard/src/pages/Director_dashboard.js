import { Box, TextField, Button, Typography, Grid, IconButton, Paper, Stack, Card, CardMedia, CardContent, Autocomplete, Fade, Divider, CircularProgress } from '@mui/material';
import { colors } from '../components/colors';
import React, { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import SearchIcon from '@mui/icons-material/Search';
import GridViewIcon from '@mui/icons-material/GridView';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import { useNavigate } from 'react-router-dom';
import ImageRibbon from '../components/Image_ribbon';
import ArtifactDisplay from '../components/Artifact_display';
import SignOutIcon from '../components/SignOut';
import CreateNewButton from '../components/create_new_button';
import host from '../context/config';
import axios from 'axios';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import swal from 'sweetalert2';
import EditButton from '../components/edit_button';
import DeleteButton from '../components/delete_button';
import SettingsIcon from '@mui/icons-material/Settings';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { getCategories } from '../Services/categoryService';
import { getCollectionsByCategory } from '../Services/collectionService';
import { getObjectTypesByCollection } from '../Services/objectTypeService';
import { getMuseums } from '../Services/museumService';

const Director_dashboard = () => {
    // --- STATE (UNCHANGED) ---
    const [searchQuery, setSearchQuery] = useState("");
    const [filteredArtifacts, setFilteredArtifacts] = useState([]);
    const [selectedArtifact, setSelectedArtifact] = useState(null);
    const [page, setPage] = useState(1);
    const [isMoreDataAvailable, setIsMoreDataAvailable] = useState(true);
    const navigate = useNavigate();
    const { permissions = [] } = useContext(AuthContext);

    // Dropdowns
    const [categories, setCategories] = useState([]);
    const [collections, setCollections] = useState([]);
    const [objectTypes, setObjectTypes] = useState([]);
    const [museums, setMuseums] = useState([]);
    const [categoryId, setCategoryId] = useState(null);
    const [collectionId, setCollectionId] = useState(null);
    const [objectTypeId, setObjectTypeId] = useState(null);
    const [museumId, setMuseumId] = useState(null);

    const [isSearchingVisual, setIsSearchingVisual] = useState(false);
    const fileInputRef = useRef(null);

    // --- API & EFFECTS (UNCHANGED) ---
    const artifactsDataAPI = async (payload) => {
        try {
            const token = localStorage.getItem('tokenApp');
            const response = await axios.post(`${host}/api/artifacts/search`, payload, {
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            });
            return response.data.data;
        } catch (error) {
            if (error.response) throw new Error(error.response.data.message || 'Server error');
            throw new Error('Network error');
        }
    }

    useEffect(() => {
        const token = localStorage.getItem('tokenApp');
        getCategories(token).then(setCategories).catch(() => setCategories([]));
        getMuseums(token).then(setMuseums).catch(() => setMuseums([]));
    }, []);

    useEffect(() => {
        if (!categoryId) { setCollections([]); setCollectionId(null); return; }
        const token = localStorage.getItem('tokenApp');
        getCollectionsByCategory(categoryId, token).then(setCollections).catch(() => setCollections([]));
        setObjectTypes([]); setObjectTypeId(null);
    }, [categoryId]);

    useEffect(() => {
        if (!collectionId) { setObjectTypes([]); setObjectTypeId(null); return; }
        const token = localStorage.getItem('tokenApp');
        getObjectTypesByCollection(collectionId, token).then(setObjectTypes).catch(() => setObjectTypes([]));
    }, [collectionId]);

    useEffect(() => {
        setFilteredArtifacts([]); setIsMoreDataAvailable(true); setPage(1);
        fetchArtifacts("", 1);
    }, []);

    const fetchArtifacts = async (query, pageNum = 1, overrides = {}) => {
        try {
            const payload = {
                search: query,
                page: pageNum,
                catagory_id: overrides.categoryId !== undefined ? overrides.categoryId : categoryId,
                collection_id: overrides.collectionId !== undefined ? overrides.collectionId : collectionId,
                object_type_id: overrides.objectTypeId !== undefined ? overrides.objectTypeId : objectTypeId,
                museum_id: overrides.museumId !== undefined ? overrides.museumId : museumId,
            }
            const results = await artifactsDataAPI(payload);
            if (Array.isArray(results) && results.length > 0) {
                if (pageNum === 1) setFilteredArtifacts(results);
                else setFilteredArtifacts(prev => [...prev, ...results]);
                if (results.length < 15) setIsMoreDataAvailable(false);
            } else {
                if (pageNum === 1) {
                    setFilteredArtifacts([]);
                    if(query || categoryId) swal.fire({ title: "No Results", text: "Try adjusting your filters.", icon: "info", confirmButtonColor: colors.secondary });
                    setIsMoreDataAvailable(false);
                } else setIsMoreDataAvailable(false);
            }
        } catch (error) {
            setFilteredArtifacts([]);
        }
    };

    const handleNextPage = () => {
        const nextPage = page + 1;
        setPage(nextPage);
        fetchArtifacts(searchQuery, nextPage);
    }

    const handleClearFilters = () => {
        setCategoryId(null); setCollectionId(null); setObjectTypeId(null); setMuseumId(null); setSearchQuery("");
        setCollections([]); setObjectTypes([]);
        setSelectedArtifact(null); 
        setFilteredArtifacts([]); setIsMoreDataAvailable(true); setPage(1);
        fetchArtifacts("", 1, { categoryId: null, collectionId: null, objectTypeId: null, museumId: null });
    }

    const handleVisualSearch = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        setIsSearchingVisual(true);
        setFilteredArtifacts([]);
        setSelectedArtifact(null);
        setIsMoreDataAvailable(false);

        try {
            const formData = new FormData();
            formData.append('image', file);

            const token = localStorage.getItem('tokenApp');
            const response = await axios.post(`${host}/api/artifacts/search-visual`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.data && response.data.results) {
                setFilteredArtifacts(response.data.results);
                if (response.data.results.length === 0) {
                    swal.fire({ title: "No Matches", text: "Could not find closely matching artifacts.", icon: "info", confirmButtonColor: colors.secondary });
                }
            }
        } catch (error) {
            console.error('Visual search failed:', error);
            swal.fire('Error', 'Failed to perform visual search.', 'error');
        } finally {
            setIsSearchingVisual(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    // --- RENDER ---
    return (
        // 1. VIEWPORT LOCK: Fixed height, no page scroll
        <Box sx={{ 
            backgroundColor: colors.background, 
            height: 'calc(100vh - 70px)', // Subtract header height
            overflow: 'hidden', 
            display: 'flex', 
            flexDirection: 'column' 
        }}>
            
            {/* 2. COMPACT FILTER BAR */}
            <Paper 
                elevation={0} 
                sx={{ 
                    flexShrink: 0, // Prevent shrinking
                    p: 1.5, mx: 2, mt: 2, mb: 1, borderRadius: 2, 
                    backgroundColor: colors.surface, border: `1px solid ${colors.border}`,
                    display: 'flex', flexDirection: 'column', gap: 1.5
                }}
            >
                {/* Search & Actions */}
                <Stack direction="row" spacing={2} alignItems="center">
                    <Box sx={{ display: 'flex', alignItems: 'center', backgroundColor: colors.background, borderRadius: 2, px: 2, flex: 1, maxWidth: 600, height: 40 }}>
                        <SearchIcon sx={{ color: colors.textSecondary }} />
                        <TextField
                            fullWidth variant="standard" placeholder="Search artifacts..."
                            value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                            InputProps={{ disableUnderline: true }} sx={{ ml: 1 }}
                        />
                        <IconButton 
                            onClick={() => fileInputRef.current && fileInputRef.current.click()}
                            sx={{ color: colors.textSecondary, width: 32, height: 32, mr: 1, '&:hover': { color: colors.primary } }}
                            size="small"
                            title="Visual Search (Upload Image)"
                        >
                            <PhotoCameraIcon fontSize="small" />
                        </IconButton>
                        <input
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            ref={fileInputRef}
                            onChange={handleVisualSearch}
                        />
                         <IconButton 
                            onClick={() => { setIsMoreDataAvailable(true); setFilteredArtifacts([]); setSelectedArtifact(null); setPage(1); fetchArtifacts(searchQuery, 1); }}
                            sx={{ backgroundColor: colors.secondary, color: 'white', '&:hover': { backgroundColor: colors.secondaryDark }, width: 28, height: 28 }}
                            size="small"
                        >
                            {isSearchingVisual ? <CircularProgress size={16} sx={{ color: 'white' }} /> : <ArrowForwardIcon fontSize="small" />}
                        </IconButton>
                    </Box>

                    <Box flex={1} />
                    
                    <Stack direction="row" spacing={1}>
                        <Button startIcon={<AssessmentIcon />} variant="outlined" size="small" onClick={() => navigate('/report', { state: { search: searchQuery, categoryId, collectionId, objectTypeId, museumId } })} disabled={filteredArtifacts.length === 0} sx={{ borderColor: colors.border, color: colors.primary }}>
                            Report
                        </Button>
                        {permissions.includes('artifact_edit') && (
                             <Button startIcon={<SettingsIcon />} variant="outlined" size="small" onClick={() => navigate('/configure')} sx={{ borderColor: colors.border, color: colors.primary }}>
                                Configure
                             </Button>
                        )}
                        <CreateNewButton /> 
                        <SignOutIcon />
                    </Stack>
                </Stack>

                {/* Filters Row */}
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                    <Autocomplete options={museums} getOptionLabel={(o) => o.museum_name} value={museums.find(m => m.museum_id === museumId) || null} onChange={(e, v) => { setMuseumId(v?.museum_id || null); setSelectedArtifact(null); setFilteredArtifacts([]); setIsMoreDataAvailable(true); setPage(1); fetchArtifacts(searchQuery, 1, { museumId: v?.museum_id || null }); }} fullWidth size="small" renderInput={(params) => <TextField {...params} label="Museum" variant="outlined" />} sx={{ bgcolor: colors.background }} />
                    <Autocomplete options={categories} getOptionLabel={(o) => o.catagory_name} value={categories.find(c => c.catagory_id === categoryId) || null} onChange={(e, v) => { setCategoryId(v?.catagory_id || null); setSelectedArtifact(null); setFilteredArtifacts([]); setIsMoreDataAvailable(true); setPage(1); fetchArtifacts(searchQuery, 1, { categoryId: v?.catagory_id || null }); }} fullWidth size="small" renderInput={(params) => <TextField {...params} label="Category" variant="outlined" />} sx={{ bgcolor: colors.background }} />
                    <Autocomplete options={collections} getOptionLabel={(o) => o.collection_name} value={collections.find(c => c.collection_id === collectionId) || null} onChange={(e, v) => { setCollectionId(v?.collection_id || null); setSelectedArtifact(null); setFilteredArtifacts([]); setIsMoreDataAvailable(true); setPage(1); fetchArtifacts(searchQuery, 1, { collectionId: v?.collection_id || null }); }} fullWidth size="small" disabled={!categoryId} renderInput={(params) => <TextField {...params} label="Collection" variant="outlined" placeholder={!categoryId ? "Select Category" : ""} />} sx={{ bgcolor: colors.background }} />
                    <Autocomplete options={objectTypes} getOptionLabel={(o) => o.object_type_name} value={objectTypes.find(o => o.object_type_id === objectTypeId) || null} onChange={(e, v) => { setObjectTypeId(v?.object_type_id || null); setSelectedArtifact(null); setFilteredArtifacts([]); setIsMoreDataAvailable(true); setPage(1); fetchArtifacts(searchQuery, 1, { objectTypeId: v?.object_type_id || null }); }} fullWidth size="small" disabled={!collectionId} renderInput={(params) => <TextField {...params} label="Object Type" variant="outlined" placeholder={!collectionId ? "Select Collection" : ""} />} sx={{ bgcolor: colors.background }} />
                    <Button onClick={handleClearFilters} sx={{ color: colors.textSecondary, minWidth: '80px', whiteSpace: 'nowrap' }}>Clear All</Button>
                </Stack>
            </Paper>

            {/* 3. MAIN CONTENT (Flex Grow to fill remaining space) */}
            <Box sx={{ flex: 1, px: 2, pb: 2, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {!selectedArtifact ? (
                    // GALLERY GRID (Scrollable if needed)
                    <Fade in={true}>
                        <Box sx={{ flex: 1, overflowY: 'auto', pr: 1 }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1} px={1}>
                                <Typography variant="subtitle1" fontWeight="bold" color={colors.textPrimary}>Gallery Overview</Typography>
                                <Typography variant="caption" color={colors.textSecondary}>{filteredArtifacts.length} items</Typography>
                            </Stack>

                            <Grid container spacing={2}>
                                {filteredArtifacts.map((artifact) => (
                                    <Grid item xs={12} sm={6} md={4} lg={3} key={artifact.id}>
                                        <Card onClick={() => setSelectedArtifact(artifact)} elevation={0} sx={{ cursor: 'pointer', borderRadius: 2, border: `1px solid ${colors.border}`, transition: '0.2s', '&:hover': { transform: 'translateY(-3px)', borderColor: colors.secondary } }}>
                                            <CardMedia component="img" height="160" image={artifact.artifact_base64} sx={{ objectFit: 'cover' }} />
                                            <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                                                <Typography variant="body2" fontWeight="bold" noWrap>{artifact.name || "Unnamed"}</Typography>
                                                <Typography variant="caption" color={colors.secondary} fontWeight="bold">#{artifact.photo_id}</Typography>
                                                {artifact.similarityScore !== undefined && (
                                                    <Typography variant="caption" sx={{ display: 'block', color: colors.primary, fontWeight: 'bold' }}>
                                                        Match: {(artifact.similarityScore * 100).toFixed(1)}%
                                                    </Typography>
                                                )}
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                ))}
                            </Grid>

                            {filteredArtifacts.length > 0 && isMoreDataAvailable && (
                                <Box textAlign="center" mt={3} mb={3}><Button variant="outlined" size="small" onClick={handleNextPage}>Load More</Button></Box>
                            )}
                            {filteredArtifacts.length === 0 && (
                                <Box textAlign="center" mt={10} color={colors.textSecondary}><GridViewIcon sx={{ fontSize: 50, mb: 2, opacity: 0.5 }} /><Typography>No artifacts found.</Typography></Box>
                            )}
                        </Box>
                    </Fade>
                ) : (
                    // DETAIL VIEW (Fits screen)
                    <Fade in={true}>
                        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
                            
                            {/* Top Bar for Detail View */}
                            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ flexShrink: 0 }}>
                                <Button startIcon={<ArrowBackIcon />} onClick={() => setSelectedArtifact(null)} sx={{ color: colors.textSecondary }} size="small">Back to Gallery</Button>
                                <Stack direction="row" spacing={1}>
                                    <EditButton artifact={selectedArtifact} />
                                    <DeleteButton artifact={selectedArtifact.artifact_id} />
                                </Stack>
                            </Stack>

                            {/* Artifact Display (Flex 1 - takes all available space) */}
                            <Paper elevation={0} sx={{ flex: 1, borderRadius: 2, border: `1px solid ${colors.border}`, overflow: 'hidden', minHeight: 0 }}>
                                <ArtifactDisplay artifact={selectedArtifact} />
                            </Paper>

                            {/* Bottom Ribbon (Fixed height) */}
                            <Paper elevation={0} sx={{ flexShrink: 0, p: 1, borderRadius: 2, border: `1px solid ${colors.border}`, bgcolor: colors.surface }}>
                                <ImageRibbon 
                                    artifacts={filteredArtifacts} 
                                    onSelect={setSelectedArtifact} 
                                    onLoadMore={isMoreDataAvailable ? handleNextPage : null} 
                                />
                            </Paper>
                        </Box>
                    </Fade>
                )}
            </Box>
        </Box>
    )
}

export default Director_dashboard;