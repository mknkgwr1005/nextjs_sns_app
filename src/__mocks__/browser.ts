import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

export const worker = setupWorker(...handlers);

let workerStartPromise: ReturnType<typeof worker.start> | undefined;

export const startWorker = () => {
  workerStartPromise ??= worker.start({ onUnhandledFrame: "bypass" });
  return workerStartPromise;
};
