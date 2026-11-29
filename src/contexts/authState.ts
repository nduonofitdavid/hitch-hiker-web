import { createContext } from "react";
import type { authCTX } from "../interfaces/ctxInterfaces";

export const authContext = createContext<authCTX | null>(null);
