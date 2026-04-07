import { useState, useContext } from "react";
import { TextField, Button, Box, Typography, Paper } from "@mui/material";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";
import host from "../context/config";

const Login = () => {
    const { login } = useContext(AuthContext);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const response = await axios.post(`${host}/api/login_admin`, { email, password });
            login(response.data.token);
        } catch (err) {
            setError("Invalid email or password");
        }
    };

    return (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
            <Paper sx={{ padding: 4, maxWidth: 400, width: "100%" }}>
                <Typography variant="h5" mb={2}>Admin Login</Typography>
                {error && <Typography color="error">{error}</Typography>}
                <form onSubmit={handleSubmit}>
                    <TextField
                        fullWidth
                        label="Email"
                        variant="outlined"
                        margin="normal"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <TextField
                        fullWidth
                        label="Password"
                        type="password"
                        variant="outlined"
                        margin="normal"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <Button type="submit" fullWidth variant="contained" sx={{ mt: 2 }}>Login</Button>
                </form>
            </Paper>
        </Box>
    );
};

export default Login;
