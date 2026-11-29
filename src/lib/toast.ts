export const TOAST_EVENT = "pb:toast";

export interface ToastDetail {
  message: string;
  tone?: "success" | "error";
}

/** Shows a short message in the site-wide live region (see Toaster.tsx). */
export function toast(message: string, tone: ToastDetail["tone"] = "success") {
  window.dispatchEvent(new CustomEvent<ToastDetail>(TOAST_EVENT, { detail: { message, tone } }));
}
