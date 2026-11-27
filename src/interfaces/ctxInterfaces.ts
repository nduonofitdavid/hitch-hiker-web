export interface authCTX {
  showAuthScreen: boolean;
  setShowAuthScreen: React.Dispatch<React.SetStateAction<boolean>>;
  isLoggedIn: boolean;
  setIsLoggedIn: React.Dispatch<React.SetStateAction<boolean>>;
  authenticatedUsername: string;
  setAuthenticatedUsername: React.Dispatch<React.SetStateAction<string>>;
}