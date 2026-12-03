import { explainError } from "./explain.js";
import { t } from "../i18n/messages.js";

export function deliver(blob, filename) {
  try {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  } catch (error) {
    explainError(t("save_failed", { code: error?.name || "?" }));
  }
}
