import useAuth from "../hooks/useAuth";
import toast from "react-hot-toast";
import { lookInSession } from "../common/session";
import { useEffect } from "react";
import { useNavigate } from "react-router";

const DashboardRoute = ({children}: any) => {
  const token = lookInSession("auth_token");
  const { setShowAuthScreen } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      toast.error("Sorry, you need to be logged in first");
      document.body.style.overflow = "hidden";
      setShowAuthScreen(true);
      scrollTo(0,0);
      navigate("/");
    }
  }, [])
  return children;
}

export default DashboardRoute;