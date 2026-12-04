"use client";
import React, { ReactNode } from "react";

type CommonContextTypes = {
  shouldStartMocks: boolean;
  testCredentials: {
    email: string;
    password: string;
  };
};

type ContextProviderProps = {
  children: ReactNode;
};

export const commonContext = React.createContext<CommonContextTypes>({
  shouldStartMocks: false,
  testCredentials: {
    email: "testuser@example.com",
    password: "testuser",
  },
});

export const ContextProvider = ({ children }: ContextProviderProps) => {
  const shouldStartMocks =
    process.env.NODE_ENV === "development" ||
    process.env.NEXT_PUBLIC_ENABLE_MOCKS === "true";

  const testCredentials = {
    email: "testuser@example.com",
    password: "testuser",
  };

  return (
    <commonContext.Provider value={{ shouldStartMocks, testCredentials }}>
      {children}
    </commonContext.Provider>
  );
};

