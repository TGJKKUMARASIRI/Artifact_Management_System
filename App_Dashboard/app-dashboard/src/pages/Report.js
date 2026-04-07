import React, { useEffect, useState } from 'react';
import { Box, Typography, Table, TableHead, TableBody, TableRow, TableCell, Button, CircularProgress, Paper, TableContainer, IconButton, Stack, Chip } from '@mui/material';
import Tooltip from '@mui/material/Tooltip';
import DownloadIcon from '@mui/icons-material/Download';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useLocation, useNavigate } from 'react-router-dom';
import host from '../context/config';
import axios from 'axios';
import { colors } from '../components/colors';
import * as XLSX from 'xlsx';
import { getCategories } from '../Services/categoryService';
import { getCollectionsByCategory } from '../Services/collectionService';
import { getObjectTypesByCollection } from '../Services/objectTypeService';
import { getMuseums } from '../Services/museumService';

const Report = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const state = location.state || {};

    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const normalizeNumbers = (value) => (value === '' || value == null ? null : parseInt(value, 10));

    const formatDateForReport = (value) => {
        if (!value) return '';
        const s = String(value);
        // Handle ISO-like strings or 'YYYY-MM-DD' or 'YYYY-MM-DD HH:MM:SS'
        const datePart = s.split('T')[0].split(' ')[0];
        if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
            const [y, m, d] = datePart.split('-');
            return `${d}/${m}/${y}`; // DD/MM/YYYY (Sri Lanka)
        }
        try {
            const d = new Date(value);
            if (isNaN(d)) return '';
            return d.toLocaleDateString('en-LK');
        } catch (e) {
            return '';
        }
    };

    const fetchPage = async (payload) => {
        const token = localStorage.getItem('tokenApp');
        const response = await axios.post(`${host}/api/artifacts/search`, payload, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });
        return response.data.data;
    }

    const fetchAllArtifacts = async () => {
        setLoading(true);
        setError(null);
        try {
            let all = [];
            let page = 1;
            const pageLimit = 15; // matches server
            while (true) {
                const payload = {
                    search: state.search || '',
                    page,
                    catagory_id: normalizeNumbers(state.categoryId),
                    collection_id: normalizeNumbers(state.collectionId),
                    object_type_id: normalizeNumbers(state.objectTypeId),
                    museum_id: normalizeNumbers(state.museumId),
                };

                // eslint-disable-next-line no-await-in-loop
                const data = await fetchPage(payload);
                if (!Array.isArray(data) || data.length === 0) break;
                all = all.concat(data.map(row => {
                    // remove images and tags from the row we store/display
                    const { artifact_base64, rgpage_base64, tags, ...rest } = row;
                    return rest;
                }));
                if (data.length < pageLimit) break;
                page += 1;
            }

            setRows(all);
        } catch (err) {
            console.error('Report fetch error', err);
            setError('Failed to fetch report data');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchAllArtifacts();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Resolve human-readable filter names for display
    const [filterDisplay, setFilterDisplay] = useState([]);

    // Export to Excel (.xlsx) using SheetJS
    const downloadExcel = () => {
        if (!rows || rows.length === 0) return;

        const data = rows.map(r => ({
            ID: r.artifact_id ?? '',
            Name: r.name ?? '',
            'Photo No': r.photo_id ?? '',
            'Register No': r.registration_id ?? '',
            Location: r.location ?? '',
            Category: r.catagory?.catagory_name ?? '',
            Collection: r.collection?.collection_name ?? '',
            'Object Type': r.object_type?.object_type_name ?? '',
            Museum: r.museum?.museum_name ?? '',
            'Acquisition Date': formatDateForReport(r.acquisition_date),
            Period: r.period ?? '',
            Material: r.material ?? '',
            Measurements: r.measurements ?? '',
            'Current Location': r.current_location ?? '',
            Remark: r.remark ?? ''
        }));

        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Artifacts');

        const now = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        const filename = `artifacts_report_${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}.xlsx`;

        XLSX.writeFile(wb, filename);
    };

    useEffect(() => {
        const token = localStorage.getItem('tokenApp');
        const entries = [];

        const resolve = async () => {
            try {
                // Search term
                if (state.search && state.search.trim() !== '') {
                    entries.push({ label: 'Search', value: state.search });
                }

                // Category
                if (state.categoryId) {
                    const cats = await getCategories(token);
                    const cat = cats.find(c => c.catagory_id === Number(state.categoryId));
                    if (cat) entries.push({ label: 'Category', value: cat.catagory_name });
                }

                // Museum
                if (state.museumId) {
                    const mus = await getMuseums(token);
                    const m = mus.find(x => x.museum_id === Number(state.museumId));
                    if (m) entries.push({ label: 'Museum', value: m.museum_name });
                }

                // Collection
                if (state.collectionId) {
                    let found = null;
                    // If category provided, fetch by category first (fast)
                    if (state.categoryId) {
                        const cols = await getCollectionsByCategory(Number(state.categoryId), token);
                        found = cols.find(c => c.collection_id === Number(state.collectionId));
                    }
                    // Fallback: iterate categories to find the collection
                    if (!found) {
                        const cats = await getCategories(token);
                        for (const cat of cats) {
                            const cols = await getCollectionsByCategory(cat.catagory_id, token);
                            const c = cols.find(x => x.collection_id === Number(state.collectionId));
                            if (c) { found = c; break; }
                        }
                    }
                    if (found) entries.push({ label: 'Collection', value: found.collection_name });
                }

                // Object Type
                if (state.objectTypeId) {
                    let found = null;
                    // If collection provided, fetch directly
                    if (state.collectionId) {
                        const ots = await getObjectTypesByCollection(Number(state.collectionId), token);
                        found = ots.find(o => o.object_type_id === Number(state.objectTypeId));
                    }
                    // Fallback: iterate categories and collections
                    if (!found) {
                        const cats = await getCategories(token);
                        outer: for (const cat of cats) {
                            const cols = await getCollectionsByCategory(cat.catagory_id, token);
                            for (const col of cols) {
                                const ots = await getObjectTypesByCollection(col.collection_id, token);
                                const o = ots.find(x => x.object_type_id === Number(state.objectTypeId));
                                if (o) { found = o; break outer; }
                            }
                        }
                    }
                    if (found) entries.push({ label: 'Object Type', value: found.object_type_name });
                }

                setFilterDisplay(entries);
            } catch (e) {
                console.error('Filter name resolution error', e);
            }
        }

        resolve();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [state]);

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
                            Artifacts Report
                        </Typography>
                        <Typography variant="caption" color={colors.textSecondary}>
                            Export and view filtered system records
                        </Typography>
                    </Box>
                </Stack>
                <Button 
                    variant="contained" 
                    startIcon={<DownloadIcon />} 
                    onClick={downloadExcel} 
                    disabled={rows.length === 0}
                    sx={{ 
                        backgroundColor: colors.secondary, 
                        color: colors.black, 
                        fontWeight: 'bold', 
                        px: 3, 
                        '&:hover': { backgroundColor: colors.secondaryDark },
                        '&.Mui-disabled': { backgroundColor: '#E2E8F0', color: '#94A3B8' }
                    }}
                >
                    Download Excel
                </Button>
            </Paper>

            {/* MAIN CONTENT */}
            <Box sx={{ maxWidth: '1600px', mx: 'auto', p: 3, width: '100%', flex: 1, display: 'flex', flexDirection: 'column' }}>
                
                {/* Filters summary */}
                {filterDisplay.length > 0 && (
                    <Box sx={{ mb: 3, display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                        <Typography variant="body2" color={colors.textSecondary} fontWeight="bold" mr={1}>
                            Active Filters:
                        </Typography>
                        {filterDisplay.map((f, i) => (
                            <Chip 
                                key={i} 
                                label={`${f.label}: ${f.value}`} 
                                size="small" 
                                sx={{ 
                                    backgroundColor: 'rgba(212, 175, 55, 0.1)', 
                                    border: `1px solid ${colors.secondary}`, 
                                    color: colors.primary, 
                                    fontWeight: 500 
                                }} 
                            />
                        ))}
                    </Box>
                )}

                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1 }}>
                        <CircularProgress sx={{ color: colors.secondary }} />
                    </Box>
                ) : error ? (
                    <Typography color="error" align="center" mt={4}>{error}</Typography>
                ) : rows.length === 0 ? (
                    <Paper elevation={0} sx={{ p: 6, borderRadius: 3, border: `1px solid ${colors.border}`, textAlign: 'center' }}>
                        <Typography sx={{ color: colors.textSecondary, fontWeight: 500 }}>No results found for the given filters.</Typography>
                    </Paper>
                ) : (
                    <Paper elevation={0} sx={{ flex: 1, borderRadius: 3, border: `1px solid ${colors.border}`, overflow: 'hidden' }}>
                        <TableContainer sx={{ maxHeight: 'calc(100vh - 200px)' }}> {/* Dynamic height to support sticky header */}
                            <Table stickyHeader>
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ backgroundColor: colors.secondary, color: colors.black, fontWeight: 'bold', whiteSpace: 'nowrap' }}>ID</TableCell>
                                        <TableCell sx={{ backgroundColor: colors.secondary, color: colors.black, fontWeight: 'bold', whiteSpace: 'nowrap' }}>Name</TableCell>
                                        <TableCell sx={{ backgroundColor: colors.secondary, color: colors.black, fontWeight: 'bold', whiteSpace: 'nowrap' }}>Photo No</TableCell>
                                        <TableCell sx={{ backgroundColor: colors.secondary, color: colors.black, fontWeight: 'bold', whiteSpace: 'nowrap' }}>Register No</TableCell>
                                        <TableCell sx={{ backgroundColor: colors.secondary, color: colors.black, fontWeight: 'bold', whiteSpace: 'nowrap' }}>Location</TableCell>
                                        <TableCell sx={{ backgroundColor: colors.secondary, color: colors.black, fontWeight: 'bold', whiteSpace: 'nowrap' }}>Category</TableCell>
                                        <TableCell sx={{ backgroundColor: colors.secondary, color: colors.black, fontWeight: 'bold', whiteSpace: 'nowrap' }}>Collection</TableCell>
                                        <TableCell sx={{ backgroundColor: colors.secondary, color: colors.black, fontWeight: 'bold', whiteSpace: 'nowrap' }}>Object Type</TableCell>
                                        <TableCell sx={{ backgroundColor: colors.secondary, color: colors.black, fontWeight: 'bold', whiteSpace: 'nowrap' }}>Museum</TableCell>
                                        <TableCell sx={{ backgroundColor: colors.secondary, color: colors.black, fontWeight: 'bold', whiteSpace: 'nowrap' }}>Acquisition Date</TableCell>
                                        <TableCell sx={{ backgroundColor: colors.secondary, color: colors.black, fontWeight: 'bold', whiteSpace: 'nowrap' }}>Period</TableCell>
                                        <TableCell sx={{ backgroundColor: colors.secondary, color: colors.black, fontWeight: 'bold', whiteSpace: 'nowrap' }}>Material</TableCell>
                                        <TableCell sx={{ backgroundColor: colors.secondary, color: colors.black, fontWeight: 'bold', whiteSpace: 'nowrap' }}>Measurements</TableCell>
                                        <TableCell sx={{ backgroundColor: colors.secondary, color: colors.black, fontWeight: 'bold', whiteSpace: 'nowrap' }}>Current Location</TableCell>
                                        <TableCell sx={{ backgroundColor: colors.secondary, color: colors.black, fontWeight: 'bold', whiteSpace: 'nowrap' }}>Remark</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {rows.map(row => (
                                        <TableRow key={row.artifact_id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                                            <TableCell>{row.artifact_id}</TableCell>
                                            <TableCell>{row.name}</TableCell>
                                            <TableCell>{row.photo_id}</TableCell>
                                            <TableCell>{row.registration_id}</TableCell>
                                            <TableCell>{row.location}</TableCell>
                                            <TableCell>{row.catagory && row.catagory.catagory_name}</TableCell>
                                            <TableCell>{row.collection && row.collection.collection_name}</TableCell>
                                            <TableCell>{row.object_type && row.object_type.object_type_name}</TableCell>
                                            <TableCell>{row.museum && row.museum.museum_name}</TableCell>
                                            <TableCell>{formatDateForReport(row.acquisition_date)}</TableCell>
                                            <TableCell>{row.period}</TableCell>
                                            <TableCell>{row.material}</TableCell>
                                            <TableCell>{row.measurements}</TableCell>
                                            <TableCell>{row.current_location}</TableCell>
                                            <TableCell>{row.remark}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                )}
            </Box>
        </Box>
    );
}

export default Report;