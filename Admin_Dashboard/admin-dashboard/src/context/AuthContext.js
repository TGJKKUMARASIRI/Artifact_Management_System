import { createContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem("token") || null);
    const navigate = useNavigate();

    //save token to local storage on login
    const login = (newToken) => {
        localStorage.setItem("token", newToken);
        setToken(newToken);
        navigate("/account_list");
    };

    //logout funstion
    const logout = () => {
        localStorage.removeItem("token");
        setToken(null);
        navigate("/login");
    };

    const isTokenValid = (token) => {
        try {
            const decoded = jwtDecode(token);
            const currentTime = Date.now() / 1000; // in seconds
            return decoded.exp && decoded.exp > currentTime;
        } catch (err) {
            return false; // if decoding fails, token is invalid
        }
    };

    //check if token exists
    useEffect(() => {
        if (!token) {
            navigate("/login");
        } else if (!isTokenValid(token)) {
            logout(); // Log out if the token is expired
        }
    }, [token, navigate]);

    return (
        <AuthContext.Provider value={{ token, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}