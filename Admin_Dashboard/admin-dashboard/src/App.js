import React from "react";
import { colorModeContext, useMode } from "./theme";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { Routes, Route } from "react-router-dom";
import Topbar from "./pages/global/Topbar";
import Sidebar1 from "./pages/global/Sidebar";
import Dashboard from "./pages/dashboard/index";
import AccountList from "./pages/Account_List/Account_list";
import RoleList from "./pages/Role_list/Role_list";
import UserLogs from "./pages/User_logs/UserLogs";
import SystemBackup from "./pages/Backup/SystemBackup";
import { AuthProvider } from "./context/AuthContext";
import Login from "./pages/Login";
import ProtectRoute from "./components/ProtectRoute";

function App() {
  const { colorMode, theme } = useMode();
  console.log("Theme:", theme);
  console.log("Color Mode:", colorMode);

  return (
    <colorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>
        <AuthProvider>
            <CssBaseline />
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route element={<ProtectRoute />}>
                <Route 
                  path="*" 
                  element={
                    <div className="app">
                      <Sidebar1 />
                      <main className="content">
                        <Topbar />
                        <Routes>
                          {/* <Route path="/dashboard" element={<Dashboard />} /> */}
                          <Route path="/account_list" element={<AccountList />} />
                          <Route path="/role_list" element={<RoleList />} />
                          <Route path="/user_logs/:id" element={<UserLogs />} />                          <Route path="/backup" element={<SystemBackup />} />                          <Route path="*" element={<AccountList />} />
                        </Routes>
                      </main>
                    </div>
                  } 
                />
              </Route>
            </Routes>
        </AuthProvider>
      </ThemeProvider>
    </colorModeContext.Provider>
  );
}

export default App;
