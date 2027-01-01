import { requireOptionalNativeModule } from "expo";

type GoogleAccessModule = {
  requestAccess: () => Promise<string | null>;
  getToken: (email: string) => Promise<string | null>;
  clearToken: (token: string) => Promise<void>;
  revokeAccess: (email: string) => Promise<void>;
};

const googleAccess = requireOptionalNativeModule<GoogleAccessModule>("GoogleAccess");

function requireAccess() {
  if (!googleAccess) throw new Error("Google access needs a newer app.");
  return googleAccess;
}

export const canConnectGoogle = googleAccess !== null;

export const requestGoogleAccess = () => requireAccess().requestAccess();

export const getGoogleToken = (email: string) => requireAccess().getToken(email);

export const clearGoogleToken = (token: string) => requireAccess().clearToken(token);

export const revokeGoogleAccess = (email: string) => requireAccess().revokeAccess(email);
