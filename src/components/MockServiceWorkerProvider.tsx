"use client";

import { commonContext } from "@/context/context";
import { useContext } from "react";
import { useEffect, useState, type ReactNode } from "react";

type Props = {
  children: ReactNode;
};

export default function MockServiceWorkerProvider({ children }: Props) {
  const { shouldStartMocks } = useContext(commonContext);
  const [startupError, setStartupError] = useState<string | null>(null);

  const [isReady, setIsReady] = useState(() => !shouldStartMocks);

  useEffect(() => {
    if (!shouldStartMocks) return;

    let isMounted = true;
    import("../__mocks__/browser")
      .then(({ startWorker }) => startWorker())
      .then(() => {
        if (isMounted) setIsReady(true);
      })
      .catch((error: unknown) => {
        console.error("Mock Service Worker failed to start", error);
        if (isMounted) {
          setStartupError(
            error instanceof Error ? error.message : String(error),
          );
        }
      });

    return () => {
      isMounted = false;
    };
  }, [shouldStartMocks]);

  if (startupError) {
    return (
      <div role="alert">
        Mock Service Worker failed to start: {startupError}
      </div>
    );
  }
  if (!isReady) return null;

  return (
    <>
      {shouldStartMocks && (
        <div
          role="status"
          className="bg-yellow-100 px-4 py-2 text-center text-sm text-yellow-900"
        >
          テストモード：モックデータを表示しています。入力内容は保存されません。
        </div>
      )}
      {children}
    </>
  );
}
