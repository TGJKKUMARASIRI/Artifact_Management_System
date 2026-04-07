import React from "react";
import { Card, CardMedia, Box, Typography, Button } from "@mui/material";
import { colors } from "./colors";
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

const ImageRibbon = ({ artifacts, onSelect, onLoadMore }) => {
    return (
        <Box
            sx={{
                display: "flex",
                overflowX: "auto",
                gap: 2,
                padding: 1,
                alignItems: "center",
                "&::-webkit-scrollbar": { height: '8px' },
                "&::-webkit-scrollbar-thumb": { backgroundColor: colors.border, borderRadius: '4px' }
            }}
        >
            {(artifacts || []).map((artifact) => (
                <Box key={artifact.id} onClick={() => onSelect(artifact)} sx={{ cursor: "pointer", flexShrink: 0 }}>
                    <Card
                        elevation={0}
                        sx={{
                            width: 100,
                            height: 100,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 2,
                            transition: 'all 0.2s',
                            '&:hover': { transform: 'translateY(-2px)', borderColor: colors.secondary }
                        }}
                    >
                        <CardMedia
                            component="img"
                            image={artifact.artifact_base64}
                            alt={artifact.name}
                            sx={{ objectFit: "cover", height: "100%", width: "100%" }}
                        />
                    </Card>
                    <Typography variant="caption" align="center" sx={{ display: 'block', mt: 0.5, color: colors.textSecondary, width: 100 }} noWrap>
                        {artifact.photo_id}
                    </Typography>
                    {artifact.similarityScore !== undefined && (
                        <Typography variant="caption" align="center" sx={{ display: 'block', color: colors.primary, fontWeight: 'bold', width: 100 }} noWrap>
                            Match: {(artifact.similarityScore * 100).toFixed(1)}%
                        </Typography>
                    )}
                </Box>
            ))}

            {/* LOAD MORE BUTTON IN RIBBON */}
            {onLoadMore && (
                <Box sx={{ flexShrink: 0, width: 100, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Button 
                        onClick={onLoadMore}
                        sx={{ 
                            minWidth: 'auto', 
                            width: 60, 
                            height: 60, 
                            borderRadius: '50%', 
                            border: `1px dashed ${colors.secondary}`,
                            color: colors.secondary
                        }}
                    >
                        <ArrowForwardIcon />
                    </Button>
                </Box>
            )}
        </Box>
    );
};

export default ImageRibbon;