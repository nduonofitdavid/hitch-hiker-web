import { createContext, useState } from "react";
import { lookInSession } from "../common/session";
import type { authCTX } from "../interfaces/ctxInterfaces";

export const authContext = createContext<authCTX | null>(null);

export const AuthProvider = ({children}: any) => {
  const [showAuthScreen, setShowAuthScreen] = useState<boolean>(false);
  const token: string = lookInSession("auth_token");
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(token ? true : false);
  const [authenticatedUsername, setAuthenticatedUsername] = useState<string>('');
  
  return <authContext.Provider value={{showAuthScreen, setShowAuthScreen, isLoggedIn, setIsLoggedIn, authenticatedUsername, setAuthenticatedUsername}}>
    {children}
  </authContext.Provider>
}