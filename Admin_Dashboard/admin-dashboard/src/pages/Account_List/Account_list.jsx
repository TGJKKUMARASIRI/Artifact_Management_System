import { Box, Button, Typography, useTheme } from "@mui/material"; 
import Header from "../../components/Header";
import { DataGrid } from '@mui/x-data-grid';
import User_table from "../../components/user_table";
import AddIcon from "@mui/icons-material/Add";
import { useState } from "react";
import CreateUserModal from "./create_user_model";

const Account_list = () => {
    const [open, setOpen] = useState(false);

    return (
        <Box sx={{ m: "20px" }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Header title="Account Management" subtitle="Manage and oversee all user accounts" />

                <Button 
                    variant="contained" 
                    color="primary" 
                    startIcon={<AddIcon />} 
                    onClick={() => setOpen(true)} 
                    sx={{ 
                        textTransform: 'none', 
                        fontWeight: 'bold', 
                        borderRadius: '8px', 
                        boxShadow: 2,
                        px: 3, 
                        py: 1 
                    }}
                >
                    Create New User
                </Button>
            </Box>
            <Box>
                <User_table />
            </Box>
            <CreateUserModal open={open} onClose={() => setOpen(false)} />
        </Box>
    )
}

export default Account_list;