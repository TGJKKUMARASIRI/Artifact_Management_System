// import { createContext, useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import { jwtDecode } from 'jwt-decode';

// export const AuthContext = createContext();

// export const AuthProvider = ({ children }) => {
//     const [token, setToken] = useState(localStorage.getItem("tokenApp") || null);
//     const navigate = useNavigate();
//     const [role, setRole] = useState(null);

//     //save token to local storage on login
//     // const login = (newToken) => {
//     //     localStorage.setItem("token", newToken);
//     //     setToken(newToken);
//     //     navigate("/dashboard");
//     // };
//     const isTokenValid = (token) => {
//         try {
//             const decoded = jwtDecode(token);
//             const currentTime = Date.now() / 1000; // in seconds
//             return decoded.exp && decoded.exp > currentTime;
//         } catch (err) {
//             return false; // if decoding fails, token is invalid
//         }
//     };

//     const login = (newToken) => {
//         localStorage.setItem("tokenApp", newToken);
//         setToken(newToken);
//         const decodedToken = jwtDecode(newToken); // Decode the token to extract role
//         const userRole = decodedToken.role_id; // Assuming the role is stored as "role" in the token
//         setRole(userRole);

//         // Redirect based on role
//         if (userRole === 6 || userRole === 7 || userRole === 8) {
//             navigate("/Student_dashboard");
//         } else if (userRole === 4 || userRole === 5) {
//             navigate("/Staff_dashboard");
//         } else if (userRole === 3) {
//             navigate("/Director_dashboard");
//         } else {
//             // console.error("Unrecognized role_id:", userRole);
//             alert("Your account type is not recognized. Please contact support.");
//             navigate("/login"); // Redirect to login or an error page
//         }
//     };

//     //logout funstion
//     const logout = () => {
//         localStorage.removeItem("tokenApp");
//         setToken(null);
//         navigate("/login");
//     };

//     //check if token exists
//     // useEffect(() => {
//     //     if (!token) {
//     //         navigate("/login");
//     //     }
//     // }, [token, navigate]);

//     // Check if token exists and validate role
//     useEffect(() => {
//         if (token) {
//             if (!isTokenValid(token)) {
//                 logout(); // Log out if the token is expired
//             } else {
//                 try {
//                     const decodedToken = jwtDecode(token);
//                     const userRole = decodedToken.role_id;
//                     setRole(userRole);

//                     // Redirect based on role
//                     if (userRole === "student") {
//                         navigate("/Student_dashboard");
//                     } else if (userRole === "staff") {
//                         navigate("/Staff_dashboard");
//                     } else if (userRole === "director") {
//                         navigate("/Director_dashboard");
//                     }
//                 } catch (error) {
//                     // console.error("Unrecognized role_id:", userRole);
//                     alert("Your account type is not recognized. Please contact support.");
//                     navigate("/login"); // Redirect to login or an error page   
//                 }
//             }
//         } else {
//             navigate("/login");
//         }
//     }, [token, navigate]);

//     return (
//         <AuthContext.Provider value={{ token, role, login, logout }}>
//             {children}
//         </AuthContext.Provider>
//     );
// }

import { createContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {jwtDecode} from "jwt-decode";
import host from '../context/config';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem("tokenApp") || null);
    const [permissions, setPermissions] = useState([]);
    const navigate = useNavigate();

    // Validate token expiration
    const isTokenValid = (token) => {
        try {
            const decoded = jwtDecode(token);
            const now = Date.now() / 1000;
            return decoded.exp && decoded.exp > now;
        } catch (err) {
            return false;
        }
    };

    // Login handler
    const login = async (newToken) => {
        localStorage.setItem("tokenApp", newToken);
        setToken(newToken);

        try {
            // Fetch user permissions from backend
            const res = await fetch(`${host}/auth/me`, {
                headers: {
                    Authorization: `Bearer ${newToken}`
                }
            });

            const data = await res.json();

            console.log("Fetched user data:", data);

            if (!data.permissions) {
                alert("Failed to load permissions.");
                logout();
                return;
            }

            const userPermissions = data.permissions
                .split(",")
                .map(p => p.trim());

            setPermissions(userPermissions);

            console.log("User permissions:", userPermissions);

            const allowed = userPermissions.some(p =>
                ["artifact_view", "artifact_edit", "artifact_delete"].includes(p)
            );

            if (!allowed) {
                alert("You do not have permission to access this system.");
                logout();
                return;
            }

            navigate("/Director_dashboard");

        } catch (err) {
            console.error("Permission Fetch Error:", err);
            logout();
        }
    };


    // Logout handler
    const logout = () => {
        localStorage.removeItem("tokenApp");
        setToken(null);
        setPermissions([]);
        navigate("/login");
    };

    // Token validation on refresh
    useEffect(() => {
        if (!token) {
            navigate("/login");
            return;
        }

        if (!isTokenValid(token)) {
            logout();
            return;
        }

        // try {
        //     const decoded = jwtDecode(token);

        //     const userPermissions = decoded.permissions
        //         ? decoded.permissions.split(",").map(p => p.trim())
        //         : [];

        //     setPermissions(userPermissions);

        //     const allowed = userPermissions.some(p =>
        //         ["artifact_view", "artifact_edit", "artifact_delete"].includes(p)
        //     );

        //     if (!allowed) {
        //         alert("You do not have permission to access this system.");
        //         logout();
        //         return;
        //     }

        // } catch (err) {
        //     logout();
        // }

    }, [token, navigate]);

    return (
        <AuthContext.Provider value={{ token, permissions, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
