export type LoadingStateType = {
  show: boolean;
  showLoading: () => void;
  hideLoading: () => void;
};

export type ToastStateType = {
  show: boolean;
  type: "success" | "failed";
  message: string;
  showToast: (type: "success" | "failed", message: string) => void;
  hideToast: () => void;
};
