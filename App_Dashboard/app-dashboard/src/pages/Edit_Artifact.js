import React, { useState, useEffect } from 'react';
import { Box, TextField, Button, Typography, Grid, IconButton, Paper, Stack, Divider, MenuItem } from '@mui/material';
import { colors } from '../components/colors';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import SaveIcon from '@mui/icons-material/Save';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close'; 
import { useNavigate, useLocation } from 'react-router-dom';
import Swal from 'sweetalert2';
import axios from 'axios';
import host from '../context/config';
import { getCategories } from '../Services/categoryService';
import { getCollectionsByCategory } from "../Services/collectionService";
import { getObjectTypesByCollection } from "../Services/objectTypeService";
import { getMuseums } from "../Services/museumService";

const Edit_Artifact = () => {
    // --- STATE MANAGEMENT & LOGIC (UNCHANGED) ---
    const locationState = useLocation();
    const artifact = locationState.state?.artifact;
    const [image1, setImage1] = useState(null);
    const [image2, setImage2] = useState(null);
    const [object, setObject] = useState("");
    const [location, setLocation] = useState("");
    const [photoNo, setPhotoNo] = useState("");
    const [registerNo, setRegisterNo] = useState("");
    const [registerPage, setRegisterPage] = useState("");

    const [origin, setOrigin] = useState("");
    const [acquisition_date, setAcquisition_date] = useState("");
    const [acquisition_method, setAcquisition_method] = useState("");
    const [period, setPeriod] = useState("");
    const [material, setMaterial] = useState("");
    const [measurements, setMeasurements] = useState("");
    const [current_location, setCurrent_location] = useState("");
    const [remark, setRemark] = useState("");
    const [tags, setTags] = useState("");

    const [categories, setCategories] = useState([]);
    const [collections, setCollections] = useState([]);
    const [objectTypes, setObjectTypes] = useState([]);
    const [museums, setMuseums] = useState([]);

    const [categoryId, setCategoryId] = useState("");
    const [collectionId, setCollectionId] = useState("");
    const [objectTypeId, setObjectTypeId] = useState("");
    const [museumId, setMuseumId] = useState("");

    const [isChange, setIsChange] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (artifact) {
            setObject(artifact.name || "");
            setLocation(artifact.location || "");
            setPhotoNo(artifact.photo_id || "");
            setRegisterNo(artifact.registration_id || "");
            setRegisterPage(artifact.repage_no || "");
            setOrigin(artifact.origin || "");
            setAcquisition_date(formatDateForInput(artifact.acquisition_date) || "");
            setAcquisition_method(artifact.acquisition_method || "");
            setPeriod(artifact.period || "");
            setMaterial(artifact.material || "");
            setMeasurements(artifact.measurements || "");
            setCurrent_location(artifact.current_location || "");
            setRemark(artifact.remark || "");
            setTags(artifact.tags || "");

            setCategoryId(artifact.catagory_id || "");
            setCollectionId(artifact.collection_id || "");
            setObjectTypeId(artifact.object_type_id || "");
            setMuseumId(artifact.museum_id || "");

            if (artifact.artifact_base64) {
                setImage1(artifact.artifact_base64);
            }
            if (artifact.rgpage_base64) {
                setImage2(artifact.rgpage_base64);
            }
        }
    }, [artifact]);

    const handleImageChange = (e, imageSetter) => {
        imageSetter(e.target.files[0]);
    };

    useEffect(() => {
        const token = localStorage.getItem("tokenApp");
        getCategories(token).then(setCategories);
        getMuseums(token).then(setMuseums);
    }, []);

    useEffect(() => {
        if (!categoryId) return;
        const token = localStorage.getItem("tokenApp");

        if (artifact && artifact.catagory_id === categoryId) {
            getCollectionsByCategory(categoryId, token).then(setCollections);
            return;
        }

        getCollectionsByCategory(categoryId, token).then(setCollections);
        setCollectionId("");
        setObjectTypes([]);
        setObjectTypeId("");
    }, [categoryId]);

    useEffect(() => {
        if (!collectionId) return;
        const token = localStorage.getItem("tokenApp");

        if (artifact && artifact.collection_id === collectionId) {
            getObjectTypesByCollection(collectionId, token).then(setObjectTypes);
            return;
        }

        getObjectTypesByCollection(collectionId, token).then(setObjectTypes);
        setObjectTypeId("");
    }, [collectionId]);

    const EditArtifact = async (formData, token) => {
        try {
            const response = await axios.put(`${host}/api/artifacts/update`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`
                },
            });
            return response.data; 
        } catch (error) {
            console.error('Error creating artifact:', error);
            if (error.response) {
                throw new Error(error.response.data.message || 'Server error');
            }
            throw new Error('Network error or server not reachable');
        }
    };

    const formatDateForInput = (value) => {
        if (!value) return '';
        if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
        const d = new Date(value);
        if (!isNaN(d.getTime())) return d.toISOString().split('T')[0];
        const m = String(value).match(/(\d{4}-\d{2}-\d{2})/);
        return m ? m[1] : '';
    };

    const normalizeNumbers = (value) => (value === "" ? null : parseInt(value, 10));

    const handleSubmit = async (e) => {
        if (!isChange) {
            Swal.fire({
                title: 'No Changes Detected',
                text: 'Please make changes before submitting.',
                icon: 'warning',
                confirmButtonText: 'OK',
                confirmButtonColor: '#f1c40f',
            });
            return;
        }

        const missing = [];
        if (!object || String(object).trim() === '') missing.push('Object');
        if (!photoNo || String(photoNo).trim() === '') missing.push('Photo No');
        if (!registerNo || String(registerNo).trim() === '') missing.push('Register No');
        if (!registerPage || String(registerPage).trim() === '') missing.push('Register Page');
        if (!location || String(location).trim() === '') missing.push('Location');
        if (!categoryId) missing.push('Category');

        if (missing.length > 0) {
            Swal.fire({
                title: 'Missing required fields',
                text: `Please fill the following fields: ${missing.join(', ')}`,
                icon: 'warning',
                confirmButtonText: 'OK',
                confirmButtonColor: '#f1c40f',
            });
            return;
        }

        const formData = {
            id: artifact.artifact_id, 
            name: object,
            location: location,
            repage_no: registerPage,
            photo_id: photoNo,
            registration_id: registerNo,
            catagory_id: normalizeNumbers(categoryId),
            collection_id: normalizeNumbers(collectionId),
            object_type_id: normalizeNumbers(objectTypeId),
            museum_id: normalizeNumbers(museumId),
            origin: origin,
            acquisition_date: acquisition_date,
            acquisition_method: acquisition_method,
            period: period,
            material: material,
            measurements: measurements,
            current_location: current_location,
            remark: remark,
            tags: tags,
        }

        if (image1 instanceof File) {
            formData.artifact = image1;
        }

        if (image2 instanceof File) {
            formData.rgpage = image2;
        }

        const token = localStorage.getItem('tokenApp');

        try {
            const result = await EditArtifact(formData, token);
            Swal.fire({
                title: 'Success',
                text: result.message,
                icon: 'success',
                confirmButtonText: 'OK',
                confirmButtonColor: '#10B981',
            })
            navigate('/Director_dashboard'); 
        } catch (err) {
            Swal.fire({
                title: 'Error',
                text: err.message,
                icon: 'error',
                confirmButtonText: 'OK',
                confirmButtonColor: '#d33',
            });
        }
    }

    // --- REUSABLE COMPONENT: Image Upload Dropzone ---
    // Modified to handle existing URL strings vs new File objects
    const ImageDropzone = ({ label, image, setImage }) => {
        const displayUrl = image ? (typeof image === "string" ? image : URL.createObjectURL(image)) : null;

        return (
            <Box 
                sx={{ 
                    border: `2px dashed ${colors.border}`, 
                    borderRadius: 2, 
                    p: 2, 
                    height: '280px', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    bgcolor: 'white',
                    position: 'relative',
                    transition: 'border 0.3s',
                    '&:hover': { borderColor: colors.secondary }
                }}
            >
                <Typography variant="subtitle2" color={colors.textSecondary} fontWeight="bold" textTransform="uppercase" sx={{ position: 'absolute', top: 16, left: 16 }}>
                    {label}
                </Typography>
                
                {image ? (
                    <Box sx={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 3 }}>
                        <img 
                            src={displayUrl} 
                            alt="Preview" 
                            style={{ maxWidth: '100%', maxHeight: '180px', objectFit: 'contain', borderRadius: '4px' }} 
                        />
                        <IconButton 
                            size="small" 
                            onClick={() => { setImage(null); setIsChange(true); }}
                            sx={{ position: 'absolute', top: 0, right: 0, bgcolor: 'white', border: '1px solid #eee', '&:hover':{bgcolor:'#ffebee'} }}
                        >
                            <DeleteIcon color="error" fontSize="small" />
                        </IconButton>
                    </Box>
                ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 0.6, mt: 3 }}>
                        <CloudUploadIcon sx={{ fontSize: 48, mb: 1, color: colors.textSecondary }} />
                        <Typography variant="body2" color="textSecondary">Click below</Typography>
                    </Box>
                )}

                <Button variant="outlined" component="label" size="small" sx={{ mt: 'auto', borderRadius: 5, textTransform: 'none' }}>
                    {image ? 'Change Image' : 'Browse Files'}
                    <input type="file" hidden accept="image/*" onChange={(e) => { handleImageChange(e, setImage); setIsChange(true); }} />
                </Button>
            </Box>
        );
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
                            Edit Artifact
                        </Typography>
                        <Typography variant="caption" color={colors.textSecondary}>
                            Update details for registration #{registerNo}
                        </Typography>
                    </Box>
                </Stack>
                <Button 
                    variant="contained" 
                    startIcon={<SaveIcon />} 
                    onClick={handleSubmit}
                    sx={{ backgroundColor: colors.secondary, fontWeight: 'bold', px: 4, '&:hover': { backgroundColor: colors.secondaryDark } }}
                >
                    Save Changes
                </Button>
            </Paper>

            {/* MAIN FORM CONTENT (Centered Stack Layout) */}
            <Box sx={{ maxWidth: '1000px', mx: 'auto', p: 3, width: '100%' }}>
                <Stack spacing={4}>
                    
                    {/* SECTION 1: MEDIA ASSETS */}
                    <Paper elevation={0} sx={{ p: 4, borderRadius: 3, border: `1px solid ${colors.border}` }}>
                        <Typography variant="h6" color={colors.primary} fontWeight="bold" mb={3}>
                            Media Assets
                        </Typography>
                        <Grid container spacing={3}>
                            <Grid item xs={12} sm={6}>
                                <ImageDropzone label="Object Photo" image={image1} setImage={setImage1} />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <ImageDropzone label="Register Page Scan" image={image2} setImage={setImage2} />
                            </Grid>
                        </Grid>
                    </Paper>

                    {/* SECTION 2: BASIC DETAILS */}
                    <Paper elevation={0} sx={{ p: 4, borderRadius: 3, border: `1px solid ${colors.border}` }}>
                        <Typography variant="h6" color={colors.primary} fontWeight="bold" mb={3}>
                            Basic Information
                        </Typography>
                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <TextField label="Object Name" value={object} onChange={(e) => { setObject(e.target.value); setIsChange(true); }} fullWidth required variant="outlined" placeholder="e.g. Bronze Statue of Buddha" />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField label="Photo No" value={photoNo} onChange={(e) => { setPhotoNo(e.target.value); setIsChange(true); }} fullWidth required variant="outlined" />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField label="Location" value={location} onChange={(e) => { setLocation(e.target.value); setIsChange(true); }} fullWidth required variant="outlined" />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField label="Register No" value={registerNo} onChange={(e) => { setRegisterNo(e.target.value); setIsChange(true); }} fullWidth required variant="outlined" />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField label="Register Page No" value={registerPage} onChange={(e) => { setRegisterPage(e.target.value); setIsChange(true); }} fullWidth required variant="outlined" />
                            </Grid>
                        </Grid>
                    </Paper>

                    {/* SECTION 3: CLASSIFICATION (With Clear Crosses) */}
                    <Paper elevation={0} sx={{ p: 4, borderRadius: 3, border: `1px solid ${colors.border}` }}>
                        <Typography variant="h6" color={colors.primary} fontWeight="bold" mb={3}>
                            Classification
                        </Typography>
                        <Grid container spacing={3}>
                            <Grid item xs={12} sm={6}>
                                <TextField 
                                    select 
                                    label="Museum" 
                                    value={museumId} 
                                    onChange={(e) => { setMuseumId(e.target.value); setIsChange(true); }} 
                                    fullWidth 
                                    variant="outlined"
                                    InputProps={{
                                        endAdornment: museumId ? (
                                            <IconButton size="small" sx={{ position: 'absolute', right: 28 }} onMouseDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setMuseumId(""); setIsChange(true); }}>
                                                <CloseIcon fontSize="small" />
                                            </IconButton>
                                        ) : null
                                    }}
                                >
                                    {museums.length > 0 ? museums.map((c) => <MenuItem key={c.museum_id} value={c.museum_id}>{c.museum_name}</MenuItem>) : <MenuItem disabled>No museums available</MenuItem>}
                                </TextField>
                            </Grid>
                            
                            <Grid item xs={12} sm={6}>
                                <TextField 
                                    select 
                                    label="Category" 
                                    value={categoryId} 
                                    onChange={(e) => { setCategoryId(e.target.value); setIsChange(true); }} 
                                    fullWidth 
                                    required 
                                    variant="outlined"
                                    InputProps={{
                                        endAdornment: categoryId ? (
                                            <IconButton size="small" sx={{ position: 'absolute', right: 28 }} onMouseDown={(e) => e.stopPropagation()} onClick={(e) => { 
                                                e.stopPropagation(); 
                                                setCategoryId(""); 
                                                setCollections([]); 
                                                setCollectionId(""); 
                                                setObjectTypes([]); 
                                                setObjectTypeId(""); 
                                                setIsChange(true);
                                            }}>
                                                <CloseIcon fontSize="small" />
                                            </IconButton>
                                        ) : null
                                    }}
                                >
                                    {categories.length > 0 ? categories.map((c) => <MenuItem key={c.catagory_id} value={c.catagory_id}>{c.catagory_name}</MenuItem>) : <MenuItem disabled>No categories available</MenuItem>}
                                </TextField>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField 
                                    select 
                                    label="Collection" 
                                    value={collectionId} 
                                    onChange={(e) => {
                                        setCollectionId(e.target.value); 
                                        setIsChange(true);
                                        if(!e.target.value) {setObjectTypes([]); setObjectTypeId("")}
                                    }} 
                                    fullWidth 
                                    disabled={!categoryId} 
                                    variant="outlined"
                                    InputProps={{
                                        endAdornment: collectionId ? (
                                            <IconButton size="small" sx={{ position: 'absolute', right: 28 }} onMouseDown={(e) => e.stopPropagation()} onClick={(e) => { 
                                                e.stopPropagation(); 
                                                setCollectionId(""); 
                                                setObjectTypes([]); 
                                                setObjectTypeId(""); 
                                                setIsChange(true);
                                            }}>
                                                <CloseIcon fontSize="small" />
                                            </IconButton>
                                        ) : null
                                    }}
                                >
                                    {collections.map((c) => <MenuItem key={c.collection_id} value={c.collection_id}>{c.collection_name}</MenuItem>)}
                                </TextField>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField 
                                    select 
                                    label="Object Type" 
                                    value={objectTypeId} 
                                    onChange={(e) => { setObjectTypeId(e.target.value); setIsChange(true); }} 
                                    fullWidth 
                                    disabled={!collectionId} 
                                    variant="outlined"
                                    InputProps={{
                                        endAdornment: objectTypeId ? (
                                            <IconButton size="small" sx={{ position: 'absolute', right: 28 }} onMouseDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setObjectTypeId(""); setIsChange(true); }}>
                                                <CloseIcon fontSize="small" />
                                            </IconButton>
                                        ) : null
                                    }}
                                >
                                    {objectTypes.map((c) => <MenuItem key={c.object_type_id} value={c.object_type_id}>{c.object_type_name}</MenuItem>)}
                                </TextField>
                            </Grid>
                        </Grid>
                    </Paper>

                    {/* SECTION 4: HISTORICAL DETAILS */}
                    <Paper elevation={0} sx={{ p: 4, borderRadius: 3, border: `1px solid ${colors.border}` }}>
                        <Typography variant="h6" color={colors.primary} fontWeight="bold" mb={3}>
                            Historical & Physical Details
                        </Typography>
                        <Grid container spacing={3}>
                            <Grid item xs={12} sm={6}>
                                <TextField label="Origin" value={origin} onChange={(e) => { setOrigin(e.target.value); setIsChange(true); }} fullWidth variant="outlined" />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField label="Period" value={period} onChange={(e) => { setPeriod(e.target.value); setIsChange(true); }} fullWidth variant="outlined" />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField label="Material" value={material} onChange={(e) => { setMaterial(e.target.value); setIsChange(true); }} fullWidth variant="outlined" />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField label="Measurements" value={measurements} onChange={(e) => { setMeasurements(e.target.value); setIsChange(true); }} fullWidth variant="outlined" />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField type="date" label="Acquisition Date" value={acquisition_date} onChange={(e) => { setAcquisition_date(e.target.value); setIsChange(true); }} fullWidth InputLabelProps={{ shrink: true }} variant="outlined" />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField label="Acquisition Method" value={acquisition_method} onChange={(e) => { setAcquisition_method(e.target.value); setIsChange(true); }} fullWidth variant="outlined" />
                            </Grid>
                        </Grid>
                    </Paper>

                    {/* SECTION 5: ADDITIONAL INFO */}
                    <Paper elevation={0} sx={{ p: 4, borderRadius: 3, border: `1px solid ${colors.border}` }}>
                        <Typography variant="h6" color={colors.primary} fontWeight="bold" mb={3}>
                            Additional Information
                        </Typography>
                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <TextField label="Current Location Details" value={current_location} onChange={(e) => { setCurrent_location(e.target.value); setIsChange(true); }} fullWidth variant="outlined" />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField label="Remarks / Notes" value={remark} onChange={(e) => { setRemark(e.target.value); setIsChange(true); }} fullWidth multiline rows={3} variant="outlined" />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField label="Tags (comma separated)" value={tags} onChange={(e) => { setTags(e.target.value); setIsChange(true); }} fullWidth variant="outlined" placeholder="e.g. gold, royal, ancient" />
                            </Grid>
                        </Grid>
                    </Paper>

                    {/* BOTTOM SAVE BUTTON */}
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', pb: 4 }}>
                        <Button 
                            variant="contained" 
                            size="large"
                            startIcon={<SaveIcon />} 
                            onClick={handleSubmit}
                            sx={{ backgroundColor: colors.secondary, fontWeight: 'bold', px: 5, py: 1.5, '&:hover': { backgroundColor: colors.secondaryDark } }}
                        >
                            Save Changes
                        </Button>
                    </Box>

                </Stack>
            </Box>
        </Box>
    );
}

export default Edit_Artifact;