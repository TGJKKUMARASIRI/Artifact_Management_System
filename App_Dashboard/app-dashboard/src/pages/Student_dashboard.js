import { Box, TextField, Button, Typography, Grid, IconButton, Grid2, CircularProgress } from '@mui/material';
import { colors } from '../components/colors';
import Header from '../components/Header';
import react, { useState, useRef } from 'react';
import SearchIcon from '@mui/icons-material/Search';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import ImageRibbon from '../components/Image_ribbon';
import ArtifactDisplay from '../components/Artifact_display';
import mask1 from '../images/mask1.png';
import mask2 from '../images/mask2.jpg';
import mask3 from '../images/mask3.jpeg';
import mask4 from '../images/mask4.jpg';
import SignOutIcon from '../components/SignOut';
import CreateNewButton from '../components/create_new_button';
import host from '../context/config';
import axios from 'axios';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import swal from 'sweetalert2';
import Tippy from '@tippyjs/react';
import 'tippy.js/dist/tippy.css'; // Optional for default styling
import EditButton from '../components/edit_button';
import DeleteButton from '../components/delete_button';


const Director_dashboard = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [filteredArtifacts, setFilteredArtifacts] = useState([]);
    const [selectedArtifact, setSelectedArtifact] = useState(null);
    const [page, setPage] = useState(1);
    const [isMoreDataAvailable, setIsMoreDataAvailable] = useState(true);

    const [isSearchingVisual, setIsSearchingVisual] = useState(false);
    const fileInputRef = useRef(null);

    // Search Function
    // const handleSearch = () => {
    //     const filtered = artifactsData.filter((artifact) =>
    //         artifact.name.toLowerCase().includes(searchQuery.toLowerCase())
    //     );
    //     setFilteredArtifacts(filtered);
    // };

    const artifactsDataAPI = async (payload) => {
        try {
            const token = localStorage.getItem('tokenApp');
            const response = await axios.post(`${host}/api/artifacts/search`, payload, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
            });
            return response.data.data; // You can handle the success message and artifact object here
        } catch (error) {
            console.error('Error creating artifact:', error);
            if (error.response) {
                throw new Error(error.response.data.message || 'Server error');
            }
            throw new Error('Network error or server not reachable');
        }
    }

    // Fetch API
    const fetchArtifacts = async (query, pageNum = 1) => {
        try {
            const payload = {
                search: query,
                page: pageNum
            }
            console.log("Fetching artifacts with payload:", payload);
            const results = await artifactsDataAPI(payload); // Assume it returns a list
            console.log("Fetched Artifacts:", results);
            // setFilteredArtifacts(prevArtifacts => [...prevArtifacts, ...results]);
            // i
            if (Array.isArray(results) && results.length > 0) {
                setFilteredArtifacts(prevArtifacts => [...prevArtifacts, ...results]);
                if (results.length < 15) {
                    setIsMoreDataAvailable(false); // No more data available
                }
            } else {
                if (pageNum === 1) {
                    setFilteredArtifacts([]); // Reset if it's the first page
                    swal.fire({
                        title: "No Results Found",
                        text: "No artifacts found matching your search criteria.",
                        icon: "warning",
                        confirmButtonText: "OK",
                        confirmButtonColor: "#f1c40f",
                    })
                    setIsMoreDataAvailable(false); // No more data available
                } else {
                    setIsMoreDataAvailable(false); // No more data available
                }
            }
        } catch (error) {
            // console.error("Failed to fetch artifacts:", error);
            setFilteredArtifacts([]); // Reset if it's the first page
            swal.fire({
                title: "Error",
                text: "Error Fetching Artifacts",
                icon: "error",
                confirmButtonText: "OK",
                confirmButtonColor: "#d33",
            })
        }
    };

    const handleNextPage = () => {
        const nextPage = page + 1;
        setPage(nextPage);
        fetchArtifacts(searchQuery, nextPage);
    }

    const handleVisualSearch = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        setIsSearchingVisual(true);
        setFilteredArtifacts([]);
        setSelectedArtifact(null);
        setIsMoreDataAvailable(false); // Disable pagination for visual search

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

    // const handleSearch = (e) => {
    //     const query = e.target.value;
    //     setSearchQuery(query);

    //     // Automatically filter artifacts as you type
    //     const filtered = artifactsData.filter((artifact) =>
    //         artifact.name.toLowerCase().includes(query.toLowerCase())
    //     );
    //     console.log("Filtered Results:", filtered);
    //     setFilteredArtifacts(filtered);
    // };

    // Select Image from Ribbon
    const handleSelectArtifact = (artifact) => {
        setSelectedArtifact(artifact);
    };

    return (
        <Box
            sx={{
                backgroundColor: colors.primary,
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
            }}>
            <Grid container spacing={2} sx={{ padding: '20px', flex: 1 }} columns={24}>
                <Grid item xs={2}>
                    <Typography variant="h6" sx={{ color: colors.secondary }}>
                        Search
                    </Typography>
                </Grid>
                <Grid item xs={6}>
                    <TextField
                        // label="Search Artifacts"
                        variant="filled"
                        fullWidth
                        value={searchQuery}
                        // onChange={handleSearch}
                        onChange={(e) => { setSearchQuery(e.target.value) }}
                        placeholder="Search Artifacts"
                        size='small'
                        sx={{
                            "& .MuiInputBase-root": {
                                height: 30,
                                backgroundColor: "white !important"
                            }, // Adjust the height
                            "& .MuiInputBase-input": {
                                padding: "5px",
                                color: "black"
                            }, // Adjust padding inside
                        }}
                        InputProps={{
                            endAdornment: (
                                <>
                                    <IconButton 
                                        onClick={() => fileInputRef.current && fileInputRef.current.click()}
                                        title="Visual Search (Upload Image)"
                                        size="small"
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
                                        onClick={() => {
                                            setIsMoreDataAvailable(true); // Reset availability for fresh search
                                            setFilteredArtifacts([]); // Reset results for fresh search
                                            setSelectedArtifact(null); // Reset selected artifact
                                            const currentPage = 1;
                                            setPage(currentPage); // Reset page
                                            fetchArtifacts(searchQuery, currentPage)
                                        }}
                                    >
                                        {isSearchingVisual ? <CircularProgress size={16} /> : <SearchIcon />}
                                    </IconButton>
                                </>
                            ),
                        }}
                    />
                </Grid>
                <Grid
                    item xs={16}
                    sx={{
                        flex: 1,
                        overflow: "visible",
                        display: 'flex', // Enables flexbox for alignment
                        justifyContent: 'flex-end', // Pushes the icon to the far right
                        alignItems: 'center',
                        gap: 1,
                    }}>
                    {/* {selectedArtifact && (<DeleteButton artifact={selectedArtifact.artifact_id} />)} */}
                    {/* {selectedArtifact && (<EditButton artifact={selectedArtifact} />)} */}
                    {/* <CreateNewButton /> */}
                    <SignOutIcon />
                </Grid>
                <Grid item xs={24}>
                    <ArtifactDisplay artifact={selectedArtifact} />
                </Grid>
                <Grid item xs={24} sx={{ flex: 1, overflow: 'auto', textAlign: 'right' }}>
                    {filteredArtifacts.length > 0 && isMoreDataAvailable && (<Button
                        variant="contained"
                        onClick={handleNextPage}
                        disabled={filteredArtifacts.length === 0}
                        sx={{
                            mt: 2,
                            color: colors.black, // Text color
                            backgroundColor: colors.secondary, // Button background color
                            "&:hover": {
                                backgroundColor: colors.secondaryDark // Background color on hover
                            },
                        }}>
                        <ArrowForwardIcon />
                    </Button>)}
                </Grid>
                <Grid item xs={24} sx={{ flex: 1, overflow: 'auto' }}>
                    <ImageRibbon artifacts={filteredArtifacts} onSelect={handleSelectArtifact} />
                </Grid>
            </Grid>
        </Box>
    )
}

export default Director_dashboard;