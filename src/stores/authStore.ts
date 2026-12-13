import AsyncStorage from "@react-native-async-storage/async-storage";
import { AuthStateType } from "@src/interfaces/stateInterface";
import { create } from "zustand";

export const useAuthStore = create<AuthStateType>((set) => ({
  user: null,
  profile: null,
  isReady: false,
  isChecking: true,
  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),
  setChecking: (isChecking) => set({ isChecking }),
  setReady: async (val) => {
    if (val) {
      await AsyncStorage.setItem("@isReady", "true");
    } else {
      await AsyncStorage.removeItem("@isReady");
    }

    set({ isReady: val });
  },
  hydrateReady: async () => {
    const stored = await AsyncStorage.getItem("@isReady");

    set({ isReady: stored === "true" });
  },
}));
