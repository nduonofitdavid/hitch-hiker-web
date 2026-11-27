import { useNavigate } from "react-router";
import { useEffect } from "react";
import useAuth from "../../hooks/useAuth";
import toast from "react-hot-toast";
import { lookInSession } from "../../common/session";
import axios from "axios";

const AdminRoute = ({children}: any) => {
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
    const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
    const VERSION_NUMBER = import.meta.env.VITE_BACKEND_VERSION;
    axios.post(BACKEND_URL + VERSION_NUMBER + '/auth/login/test-token-admin', {}, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }).then((response) => {
      if (response.status === 403) {
        toast.error("Sorry, you dont have enough permission to access this page");
        navigate('/');
      }
    }).catch((_error) => {
      toast.error("Sorry an error occured, try again later");
      setTimeout(() => {navigate("/");}, 1000);
    })
  }, []);

  return children;
}

export default AdminRoute;