import { Outlet } from "react-router";
import AdminNav from "../../components/admin/adminNav";
import SideBar from "../../components/SideBar";

const AdminLayout = () => {
  return (
    <>
      <AdminNav />
      <div className="flex">
        <SideBar />
        <div>
          <Outlet />
        </div>
      </div>
    </>
  )
}

export default AdminLayout;