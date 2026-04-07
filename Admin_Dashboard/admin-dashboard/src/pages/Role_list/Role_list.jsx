import { Box, Button } from "@mui/material"; 
import Header from "../../components/Header";
import Role_table from "./Role_table";
import { useState } from "react";
import CreateUserRoleModal from "./create_user_role_model";
import AddIcon from "@mui/icons-material/Add";

const Role_list = () => {
    const [open, setOpen] = useState(false);

    return (
        <Box sx={{ m: "20px" }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Header title="Role Management" subtitle="Manage user roles and permissions" />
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
                    Create New Role
                </Button>
            </Box>
            <Box>
                <Role_table />
            </Box>
            <CreateUserRoleModal open={open} onClose={() => setOpen(false)} />
        </Box>
    )
}

export default Role_list;