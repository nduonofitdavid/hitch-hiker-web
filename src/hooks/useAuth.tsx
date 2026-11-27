import { useContext } from "react";
import { authContext } from "../contexts/authContext";
import type { authCTX } from "../interfaces/ctxInterfaces";

const useAuth = (): authCTX => {
  const context = useContext(authContext);
  if (!context) {
    throw new Error("Auth Context not used within the appropriate provider");
  }
  return context;
}

export default useAuth;