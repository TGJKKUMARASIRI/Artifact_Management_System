import React from "react";
import { Routes, Route } from "react-router-dom";
import Student_dashboard from "./pages/Student_dashboard";
import { AuthProvider } from "./context/AuthContext";
import Login from "./pages/login";
import { CssBaseline } from "@mui/material";
import Staff_dashboard from "./pages/Staff_dashboard";
import Director_dashboard from "./pages/Director_dashboard";
import Add_New_Artifact from "./pages/Add_New_Artifact";
import Edit_Artifact from "./pages/Edit_Artifact";
import Report from "./pages/Report";
import Museum from "./pages/Museum";
import Configure from "./pages/Configure";
import ProtectRoute from "./components/ProtectRoute";
import Header from "./components/Header";

function App() {
  return (
      <AuthProvider>
        <CssBaseline />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectRoute />}>
            <Route path="*" element={
              <div className="app">
                <Header />
                <main className="content">
                  <Routes>
                    <Route path="/student_dashboard" element={<Student_dashboard />} />
                    <Route path="/Staff_dashboard" element={<Staff_dashboard />} />
                    <Route path="/Director_dashboard" element={<Director_dashboard />} />
                    <Route path="/Add_New_Artifact" element={<Add_New_Artifact />} />
                    <Route path="/Edit_Artifact" element={<Edit_Artifact />} />
                    <Route path="/report" element={<Report />} />
                    <Route path="/museum" element={<Museum />} />
                    <Route path="/configure" element={<Configure />} />
                    <Route path="*" element={<Director_dashboard />} />
                  </Routes>
                </main>
              </div>
            } />
          </Route>
        </Routes>
      </AuthProvider>
  )
}

export default App;