import React, { useContext } from "react";
import AddIcon from '@mui/icons-material/Add';
import { Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { colors } from "./colors";
import Tooltip from '@mui/material/Tooltip';
import { AuthContext } from "../context/AuthContext";

const CreateNewButton = () => {
    const navigate = useNavigate();
    const { permissions = [] } = useContext(AuthContext);

    if (!permissions.includes('artifact_edit') && !permissions.includes('artifact_create')) return null;

    return (
        <Tooltip title="Create New Artifact" arrow>
            <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => navigate("/Add_New_Artifact")}
                sx={{
                    backgroundColor: colors.secondary,
                    color: colors.white,
                    fontWeight: 'bold',
                    boxShadow: '0 4px 14px 0 rgba(0,0,0,0.1)',
                    '&:hover': {
                        backgroundColor: colors.secondaryDark,
                        transform: 'translateY(-1px)'
                    }
                }}
            >
                New Artifact
            </Button>
        </Tooltip>
    );
};

export default CreateNewButton;