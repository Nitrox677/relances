export type FormState = {
  status: "idle" | "ok" | "sent" | "error";
  message?: string;
};
