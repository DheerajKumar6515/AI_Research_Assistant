import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface NotificationState {
  emailNotifications: boolean;
  researchNotifications: boolean;
  productUpdates: boolean;

  setEmailNotifications: (enabled: boolean) => void;
  setResearchNotifications: (enabled: boolean) => void;
  setProductUpdates: (enabled: boolean) => void;
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set) => ({
      emailNotifications: true,
      researchNotifications: true,
      productUpdates: false,

      setEmailNotifications: (enabled) =>
        set({ emailNotifications: enabled }),

      setResearchNotifications: (enabled) =>
        set({ researchNotifications: enabled }),

      setProductUpdates: (enabled) =>
        set({ productUpdates: enabled }),
    }),
    {
      name: "notification-preferences",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
