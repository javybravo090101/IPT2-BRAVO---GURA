import React from 'react';
import ReactDOM from "react-dom";
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Example from "./Example";
import StudentsList from "./StudentsList";
import FacultyList from "./FacultyList";
import { AuthProvider } from "./AuthProvider";
import RequireAuth from "./RequireAuth";
import AdminLayout from "./AdminLayout";
import Dashboard from "./Dashboard";
import Login from "./Login";
import Reports from "./Reports";
import Settings from "./Settings";
import CourseSettings from "./settings/CourseSettings";
import DepartmentSettings from "./settings/DepartmentSettings";
import ArchiveSettings from "./settings/ArchiveSettings";
import CalendarSettings from "./settings/CalendarSettings";
import AcademicYearSettings from "./settings/AcademicYearSettings";
import MyProfile from "./MyProfile";
import { ThemeProvider } from "./ThemeProvider";

export default function Routers() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route element={<RequireAuth><AdminLayout /></RequireAuth>}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/students" element={<StudentsList/>} />
              <Route path="/faculty" element={<FacultyList/>} />
              <Route path="/reports" element={<Reports/>} />
              <Route path="/settings" element={<Settings/>} />
              <Route path="/settings/course" element={<CourseSettings/>} />
              <Route path="/settings/department" element={<DepartmentSettings/>} />
              <Route path="/settings/archive" element={<ArchiveSettings/>} />
              <Route path="/settings/calendar" element={<CalendarSettings/>} />
              <Route path="/settings/academic-year" element={<AcademicYearSettings/>} />
              <Route path="/my-profile" element={<MyProfile/>} />
            </Route>

            <Route path="/example" element={<Example/>} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  )
}

if(document.getElementById("root")) {
    ReactDOM.render(<Routers />, document.getElementById("root"));
}