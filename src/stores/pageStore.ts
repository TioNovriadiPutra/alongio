import {
  LoadingStateType,
  ToastStateType,
} from "@src/interfaces/stateInterface";
import { create } from "zustand";

export const useLoading = create<LoadingStateType>((set) => ({
  show: false,
  showLoading: () => set(() => ({ show: true })),
  hideLoading: () => set(() => ({ show: false })),
}));

export const useToast = create<ToastStateType>((set) => ({
  show: false,
  type: "failed",
  message: "",
  showToast: (type, message) => set({ show: true, type, message }),
  hideToast: () => set({ show: false, type: "failed", message: "" }),
}));
