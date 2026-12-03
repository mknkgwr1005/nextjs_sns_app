"use client";
import React, { ReactNode } from "react";

type CommonContextTypes = {
  shouldStartMocks: boolean;
};

type ContextProviderProps = {
  children: ReactNode;
};

export const commonContext = React.createContext<CommonContextTypes>({
  shouldStartMocks: false,
});

export const ContextProvider = ({ children }: ContextProviderProps) => {
  const shouldStartMocks =
    process.env.NODE_ENV === "development" ||
    process.env.NEXT_PUBLIC_ENABLE_MOCKS === "true";

  return (
    <commonContext.Provider value={{ shouldStartMocks }}>
      {children}
    </commonContext.Provider>
  );
};
