import { Route, Routes, useLocation } from "react-router";
import { Toaster } from "react-hot-toast";

// components
import Nav from "./components/nav";
import DashboardRoute from "./components/dashboardRoute";

// pages
import Home from "./pages/home";
import Places from "./pages/places";
import Profile from "./pages/profile";
import Trips from "./pages/trips";
import Landing from "./pages/landing";
import DashboardLayout from "./pages/dashboardLayout";

// admin
import AdminRoute from "./components/admin/adminRoute";
import AdminLayout from "./pages/admin/adminLayout";
import AdminDashboard from "./pages/admin/adminDashboard";


const App = () => {
  const isDashboard = useLocation().pathname.startsWith("/dashboard");
  const isAdminRoute = useLocation().pathname.startsWith("/admin");
  return (
    <>
      <Toaster />
      {!isAdminRoute || !isDashboard ? <Nav /> : ''}
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/dashboard/" element={
          <DashboardRoute>
            <DashboardLayout />
          </DashboardRoute>
        }>

        </Route>
        <Route path = "/admin/" element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }>
          <Route index element={<AdminDashboard />} />
        </Route>
      </Routes>
    </>
  )
}

export default App;