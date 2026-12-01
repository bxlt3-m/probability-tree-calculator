import { explainError } from "./explain.js";
import { t } from "../i18n/messages.js";

// Inside the Claude artifact sandbox plain downloads are blocked, so it goes
// through claude.use("downloads"). Everywhere else a temporary <a download> does it.
export async function deliver(blob, filename) {
  const sandbox = await sandboxDownloads();
  if (sandbox) {
    try {
      await sandbox.save({ filename, data: blob });
    } catch (error) {
      if (error?.code !== "declined") {
        explainError(t("save_failed", { code: error?.code || "?" }));
      }
    }
    return;
  }

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}

async function sandboxDownloads() {
  try {
    if (typeof claude !== "undefined" && claude?.use) return await claude.use("downloads");
  } catch {
  }
  return null;
}
