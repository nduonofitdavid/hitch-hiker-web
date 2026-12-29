export interface AuthUser {
  id: string;
  full_name: string | null;
  email: string;
  is_superuser: boolean;
}

export interface authCTX {
  showAuthScreen: boolean;
  setShowAuthScreen: React.Dispatch<React.SetStateAction<boolean>>;
  user: AuthUser | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  signIn: (email: string, password: string, signal?: AbortSignal) => Promise<void>;
  signInWithGoogle: (code: string, state: string) => Promise<void>;
  signUp: (fullName: string, email: string, password: string, signal?: AbortSignal) => Promise<void>;
  addFullName: (name: string, signal?: AbortSignal) => Promise<void>;
  signOut: () => void;
}
