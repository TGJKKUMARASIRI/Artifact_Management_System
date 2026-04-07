import React, { useState, useRef, useEffect } from "react";
import { Grid, Typography, Box, Chip, Divider, Paper, Modal, IconButton, Fade, Backdrop, Stack, Tooltip } from "@mui/material";
import { colors } from "./colors";
import CloseIcon from '@mui/icons-material/Close';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

const InfoRow = ({ label, value }) => (
    <Box sx={{ mb: 2 }}>
        <Typography variant="caption" display="block" color={colors.textSecondary} fontWeight="bold" textTransform="uppercase" letterSpacing={0.5}>
            {label}
        </Typography>
        <Typography variant="body1" color={colors.textPrimary} fontWeight="500" sx={{ mt: 0.5, borderBottom: `1px solid ${colors.border}`, pb: 0.5 }}>
            {value || "—"}
        </Typography>
    </Box>
);

// --- LIGHTBOX COMPONENT (Handles Pan & Zoom) ---
const Lightbox = ({ src, onClose }) => {
    const [scale, setScale] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [startPos, setStartPos] = useState({ x: 0, y: 0 });
    const imageRef = useRef(null);

    // Reset when opening a new image
    useEffect(() => {
        setScale(1);
        setPosition({ x: 0, y: 0 });
    }, [src]);

    // Zoom Handlers
    const handleZoomIn = () => setScale(prev => Math.min(prev + 0.5, 4)); // Max zoom 4x
    const handleZoomOut = () => {
        setScale(prev => {
            const newScale = Math.max(prev - 0.5, 1);
            if (newScale === 1) setPosition({ x: 0, y: 0 }); // Reset position if fully zoomed out
            return newScale;
        });
    };
    const handleReset = () => {
        setScale(1);
        setPosition({ x: 0, y: 0 });
    };

    // Wheel Zoom
    const handleWheel = (e) => {
        e.stopPropagation(); // Stop page scroll
        if (e.deltaY < 0) handleZoomIn();
        else handleZoomOut();
    };

    // Drag Handlers
    const handleMouseDown = (e) => {
        if (scale > 1) {
            setIsDragging(true);
            setStartPos({ x: e.clientX - position.x, y: e.clientY - position.y });
            e.preventDefault(); // Prevent default drag behavior
        }
    };

    const handleMouseMove = (e) => {
        if (isDragging && scale > 1) {
            setPosition({
                x: e.clientX - startPos.x,
                y: e.clientY - startPos.y
            });
        }
    };

    const handleMouseUp = () => setIsDragging(false);

    return (
        <Modal
            open={!!src}
            onClose={onClose}
            closeAfterTransition
            BackdropComponent={Backdrop}
            BackdropProps={{ timeout: 500, sx: { backgroundColor: 'rgba(0, 0, 0, 0.95)' } }}
        >
            <Fade in={!!src}>
                <Box 
                    sx={{ position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}
                    onWheel={handleWheel}
                >
                    {/* CLOSE BUTTON (Top Right) */}
                    <IconButton 
                        onClick={onClose}
                        sx={{ position: 'absolute', top: 20, right: 20, color: 'white', bgcolor: 'rgba(255,255,255,0.1)', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' }, zIndex: 20 }}
                    >
                        <CloseIcon fontSize="large" />
                    </IconButton>

                    {/* IMAGE CONTAINER (Crops overflow) */}
                    <Box 
                        sx={{ 
                            width: '100%', 
                            height: '100%', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center',
                            cursor: scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default'
                        }}
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseUp}
                    >
                        <Box
                            component="img"
                            ref={imageRef}
                            src={src}
                            alt="Full View"
                            draggable={false} // Disable native drag
                            sx={{
                                // CRITICAL FIX: Ensure image fits screen by default
                                maxWidth: '90vw',
                                maxHeight: '85vh',
                                objectFit: 'contain',
                                transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                                transition: isDragging ? 'none' : 'transform 0.2s ease-out', // Smooth zoom, instant drag
                                userSelect: 'none'
                            }}
                        />
                    </Box>

                    {/* FLOATING TOOLBAR (Bottom Center) */}
                    <Paper 
                        elevation={6}
                        sx={{ 
                            position: 'absolute', 
                            bottom: 30, 
                            left: '50%', 
                            transform: 'translateX(-50%)', 
                            bgcolor: 'rgba(30, 41, 59, 0.9)', 
                            borderRadius: 4,
                            px: 2, py: 1,
                            display: 'flex', 
                            gap: 1,
                            zIndex: 20,
                            border: `1px solid ${colors.border}`
                        }}
                    >
                        <Tooltip title="Zoom Out">
                            <IconButton onClick={handleZoomOut} sx={{ color: 'white' }} disabled={scale <= 1}><ZoomOutIcon /></IconButton>
                        </Tooltip>
                        
                        <Typography variant="body2" sx={{ color: 'white', alignSelf: 'center', minWidth: 40, textAlign: 'center', fontWeight: 'bold' }}>
                            {Math.round(scale * 100)}%
                        </Typography>

                        <Tooltip title="Zoom In">
                            <IconButton onClick={handleZoomIn} sx={{ color: 'white' }} disabled={scale >= 4}><ZoomInIcon /></IconButton>
                        </Tooltip>

                        <Divider orientation="vertical" flexItem sx={{ bgcolor: 'rgba(255,255,255,0.3)', mx: 0.5 }} />

                        <Tooltip title="Reset View">
                            <IconButton onClick={handleReset} sx={{ color: colors.secondary }}><RestartAltIcon /></IconButton>
                        </Tooltip>
                    </Paper>
                </Box>
            </Fade>
        </Modal>
    );
};


// --- MAIN DISPLAY COMPONENT ---
const ArtifactDisplay = ({ artifact }) => {
    const [openImage, setOpenImage] = useState(null);

    if (!artifact) return null;

    const getObjectTypeName = () => {
        if (!artifact.object_type) return "—";
        return artifact.object_type.object_type_name || artifact.object_type;
    };

    // Reusable Preview Box
    const ImagePreviewBox = ({ title, src }) => (
        <Grid item xs={12} md={6} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Typography variant="subtitle2" align="center" sx={{ mb: 1, color: colors.textSecondary, fontWeight: 'bold' }}>{title}</Typography>
            <Box 
                onClick={() => src && setOpenImage(src)}
                sx={{ 
                    flex: 1, 
                    bgcolor: 'white', 
                    borderRadius: 2, 
                    border: `1px solid ${colors.border}`, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    overflow: 'hidden', 
                    p: 1,
                    cursor: src ? 'zoom-in' : 'default',
                    position: 'relative',
                    '&:hover': src ? { borderColor: colors.secondary, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' } : {}
                }}
            >
                {src ? (
                    <Box component="img" src={src} alt={title} sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', transition: 'transform 0.3s', '&:hover': { transform: 'scale(1.02)' } }} />
                ) : (
                    <Typography variant="caption" color="text.secondary">No Scan Available</Typography>
                )}
            </Box>
        </Grid>
    );

    return (
        <>
            <Grid container sx={{ height: '100%' }}>
                <Grid item xs={12} md={3} sx={{ p: 3, borderRight: `1px solid ${colors.border}`, backgroundColor: colors.surface, height: '100%', overflowY: 'auto' }}>
                    <Box mb={2}>
                        <Chip label={artifact.photo_id} sx={{ mb: 1, backgroundColor: colors.secondary, color: 'white', fontWeight: 'bold', borderRadius: 1 }} size="small" />
                        <Typography variant="h5" fontWeight="800" color={colors.primary} sx={{ fontFamily: '"Playfair Display", serif', lineHeight: 1.2 }}>
                            {artifact.name || "Unnamed Artifact"}
                        </Typography>
                    </Box>
                    <Divider sx={{ my: 2 }} />
                    <Box>
                        <InfoRow label="Registration No" value={artifact.registration_id} />
                        <InfoRow label="Register Page No" value={artifact.repage_no} />
                        <InfoRow label="Location" value={artifact.location} />
                        <InfoRow label="Object Type" value={getObjectTypeName()} />
                    </Box>
                </Grid>

                <Grid item xs={12} md={9} sx={{ backgroundColor: '#F0F2F5', p: 2, height: '100%' }}>
                    <Grid container spacing={2} sx={{ height: '100%' }}>
                        <ImagePreviewBox title="OBJECT PHOTO" src={artifact.artifact_base64} />
                        <ImagePreviewBox title="REGISTER PAGE SCAN" src={artifact.rgpage_base64} />
                    </Grid>
                </Grid>
            </Grid>

            {/* Render the Enhanced Lightbox */}
            <Lightbox src={openImage} onClose={() => setOpenImage(null)} />
        </>
    );
};

export default ArtifactDisplay;