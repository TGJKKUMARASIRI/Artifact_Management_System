import React, { useEffect, useState } from "react";
import { Box, Typography, Paper, Button, Chip } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { useParams, useNavigate } from "react-router-dom";
import { fetch_user_logs } from "./get_user_logs_api";
import { ArrowBack } from "@mui/icons-material";

const UserLogs = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getLogs = async () => {
            setLoading(true);
            const data = await fetch_user_logs(id);
            setLogs(data.logs || []);
            setLoading(false);
        };
        getLogs();
    }, [id]);

    const columns = [
        { field: "source", headerName: "Source", width: 120,
            renderCell: (params) => (
                <Typography variant="body2" sx={{ 
                    fontWeight: 'bold',
                    color: params.row.source === 'Admin' ? '#d32f2f' : '#1976d2'
                }}>
                    {params.row.source}
                </Typography>
            )
        },
        { field: "action", headerName: "Activity Type", width: 220, 
            renderCell: (params) => (
                <Typography variant="body2" sx={{ fontWeight: 'bold', textTransform: 'capitalize' }}>
                    {params.row.action ? params.row.action.replace(/_/g, ' ') : "N/A"}
                </Typography>
            )
        },
        { 
            field: "action_detail", 
            headerName: "Details", 
            flex: 1,
            renderCell: (params) => {
                const detail = params.row.action_detail;
                if (!detail) return <Typography variant="body2" color="textSecondary">-</Typography>;
                
                try {
                    const parsed = typeof detail === 'string' ? JSON.parse(detail) : detail;
                    if (typeof parsed === 'object' && parsed !== null) {
                        return (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, py: 1 }}>
                                {Object.entries(parsed).map(([key, value]) => {
                                    // Make keys more readable (e.g., museum_id -> museum id)
                                    const formattedKey = key.replace(/_/g, ' ');
                                    return (
                                        <Chip 
                                            key={key} 
                                            label={`${formattedKey}: ${typeof value === 'object' ? JSON.stringify(value) : value}`} 
                                            size="small" 
                                            variant="outlined" 
                                            sx={{ textTransform: 'capitalize', backgroundColor: 'rgba(0,0,0,0.02)' }}
                                        />
                                    );
                                })}
                            </Box>
                        );
                    }
                } catch (e) {
                    // Not a valid JSON, just display as text
                    return <Typography variant="body2">{detail}</Typography>;
                }
                return <Typography variant="body2">{String(detail)}</Typography>;
            }
        },
        { 
            field: "timestamp", 
            headerName: "Timestamp", 
            width: 200,
            renderCell: (params) => {
                if (!params.row.timestamp) return "";
                return new Date(params.row.timestamp).toLocaleString();
            }
        },
    ];

    return (
        <Box m="20px">
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h4" fontWeight="600">
                    User Activity Logs
                </Typography>
                <Button 
                    startIcon={<ArrowBack />} 
                    variant="outlined" 
                    onClick={() => navigate('/account_list')}
                >
                    Back to Accounts
                </Button>
            </Box>

            <Paper elevation={2} sx={{ height: 600, width: "100%", borderRadius: 2, overflow: 'hidden' }}>
                <DataGrid
                    rows={logs}
                    columns={columns}
                    getRowId={(row) => row.log_id}
                    loading={loading}
                    getRowHeight={() => 'auto'}
                    sx={{
                        border: 'none',
                        '& .MuiDataGrid-columnHeaders': {
                            backgroundColor: 'rgba(0, 0, 0, 0.04)',
                            borderBottom: '1px solid rgba(224, 224, 224, 1)'
                        },
                        '& .MuiDataGrid-row:hover': {
                            backgroundColor: 'rgba(0, 0, 0, 0.02)'
                        },
                        '& .MuiDataGrid-cell': {
                            borderBottom: '1px solid rgba(224, 224, 224, 0.5)'
                        }
                    }}
                />
            </Paper>
        </Box>
    );
};

export default UserLogs;