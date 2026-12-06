import type { User } from "@react-native-firebase/auth";

export type LoadingStateType = {
  show: boolean;
  showLoading: () => void;
  hideLoading: () => void;
};

export type ToastStateType = {
  show: boolean;
  type: "success" | "failed" | "info";
  message: string;
  showToast: (type: "success" | "failed" | "info", message: string) => void;
  hideToast: () => void;
};

export type AuthStateType = {
  user: User | null;
  isReady: boolean;
  isChecking: boolean;
  setUser: (user: User | null) => void;
  setChecking: (val: boolean) => void;
  setReady: (val: boolean) => Promise<void>;
  hydrateReady: () => Promise<void>;
};
