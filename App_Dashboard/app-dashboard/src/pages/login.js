import { Box, TextField, Button, Typography, Paper, InputAdornment } from '@mui/material';
import { colors } from '../components/colors';
import Header from '../components/Header';
import React, { useState, useContext } from 'react';
import axios from "axios";
import host from "../context/config";
import { AuthContext } from '../context/AuthContext';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import LoginIcon from '@mui/icons-material/Login';

const Login = () => {
    const { login } = useContext(AuthContext);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const response = await axios.post(`${host}/api/login`, { email, password });
            login(response.data.token);
        } catch (err) {
            setError("Invalid email or password");
        }
    };

    return (
        <Box
            sx={{
                backgroundColor: '#F8FAFC', // Match the rest of the app
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <Header />
            
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1, p: 3 }}>
                <Paper 
                    elevation={3} // Added shadow for the login card
                    sx={{ 
                        padding: { xs: 4, md: 6 }, 
                        maxWidth: 450, 
                        width: "100%", 
                        backgroundColor: 'white', 
                        borderRadius: 3,
                        border: `1px solid ${colors.border}`
                    }}
                >
                    <Box sx={{ textAlign: 'center', mb: 4 }}>
                        <Typography variant="h4" fontWeight="800" color={colors.primary} gutterBottom>
                            Welcome Back
                        </Typography>
                        <Typography variant="body2" color={colors.textSecondary}>
                            Sign in to access the National Museums Archive
                        </Typography>
                    </Box>

                    {error && (
                        <Box sx={{ bgcolor: '#FEF2F2', border: '1px solid #F87171', borderRadius: 1, p: 1.5, mb: 3 }}>
                            <Typography color="#DC2626" variant="body2" align="center" fontWeight="500">
                                {error}
                            </Typography>
                        </Box>
                    )}

                    <form onSubmit={handleSubmit}>
                        <TextField
                            fullWidth
                            label="Email Address"
                            variant="outlined" // Changed to outlined
                            margin="normal"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <EmailIcon sx={{ color: colors.textSecondary }} />
                                    </InputAdornment>
                                ),
                            }}
                            sx={{ mb: 2 }}
                        />
                        <TextField
                            fullWidth
                            label="Password"
                            type="password"
                            variant="outlined" // Changed to outlined
                            margin="normal"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <LockIcon sx={{ color: colors.textSecondary }} />
                                    </InputAdornment>
                                ),
                            }}
                            sx={{ mb: 4 }}
                        />
                        <Button
                            type="submit"
                            fullWidth
                            size="large"
                            variant="contained"
                            startIcon={<LoginIcon />}
                            sx={{
                                py: 1.5,
                                fontSize: '1.1rem',
                                fontWeight: 'bold',
                                color: colors.black,
                                backgroundColor: colors.secondary,
                                "&:hover": {
                                    backgroundColor: colors.secondaryDark
                                },
                            }}
                        >
                            Sign In
                        </Button>
                    </form>
                </Paper>
            </Box>
        </Box>
    )
}

export default Login;