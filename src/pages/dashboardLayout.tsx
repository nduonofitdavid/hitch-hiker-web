import DashNav from "../components/dashnav";
import { Outlet } from "react-router";

const DashboardLayout = () => {
  return (
    <>
    <DashNav />
    <div className="flex">
      <Outlet/>
    </div>
    </>
  )
}

export default DashboardLayout;