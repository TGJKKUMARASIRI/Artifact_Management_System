import React from 'react';
import { Box, Typography, Stack, Divider } from '@mui/material';
import { colors } from './colors';
import National_Emblem from '../logos/National_emblem.png';
import CameraAltIcon from '@mui/icons-material/CameraAlt';

const Header = () => {
    const HEADER_HEIGHT = 70;

    return (
        <>
            <Box
                component="header"
                sx={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(10px)',
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: `${HEADER_HEIGHT}px`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 24px',
                    zIndex: 1200,
                    borderBottom: `1px solid ${colors.border}`,
                    boxShadow: '0 4px 20px rgba(0,0,0,0.03)'
                }}
            >
                {/* LEFT: Branding Area */}
                <Stack direction="row" alignItems="center" spacing={2}>
                    {/* Primary Logo (Emblem) */}
                    <Box 
                        component="img" 
                        src={National_Emblem} 
                        alt="National Emblem" 
                        sx={{ height: '42px', width: 'auto', opacity: 0.9 }} 
                    />
                    
                    {/* Vertical Divider */}
                    <Divider orientation="vertical" flexItem sx={{ height: 24, alignSelf: 'center', borderColor: colors.border }} />

                    {/* App Title */}
                    <Box>
                        <Typography
                            variant="subtitle1"
                            sx={{
                                color: colors.primary,
                                fontWeight: 800,
                                lineHeight: 1.1,
                                fontSize: '1.1rem',
                                fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
                                letterSpacing: '-0.5px'
                            }}
                        >
                            National Museums
                        </Typography>
                        <Typography 
                            variant="caption" 
                            sx={{ 
                                color: colors.textSecondary, 
                                fontWeight: 500,
                                textTransform: 'uppercase',
                                fontSize: '0.7rem',
                                letterSpacing: '1px'
                            }}
                        >
                            Department of Cultural Affairs
                        </Typography>
                    </Box>
                </Stack>

                {/* RIGHT: Department Label (Clean, Non-Button Style) */}
                <Stack direction="row" alignItems="center" spacing={1.5}>
                    {/* Optional Divider to separate from content if window is wide, otherwise just floats right */}
                    <Box sx={{ textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
                        <Typography 
                            variant="body2" 
                            sx={{ 
                                fontWeight: 700, 
                                color: colors.primary,
                                lineHeight: 1.2
                            }}
                        >
                            Photography Division
                        </Typography>
                        <Typography variant="caption" display="block" color={colors.textSecondary}>
                            Authorized Access Only
                        </Typography>
                    </Box>
                    
                    {/* Icon Container */}
                    <Box sx={{ 
                        bgcolor: 'rgba(0,0,0,0.04)', 
                        p: 1, 
                        borderRadius: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <CameraAltIcon sx={{ color: colors.secondary, fontSize: 22 }} />
                    </Box>
                </Stack>
            </Box>

            {/* Spacer */}
            <Box sx={{ height: `${HEADER_HEIGHT}px` }} />
        </>
    );
};

export default Header;