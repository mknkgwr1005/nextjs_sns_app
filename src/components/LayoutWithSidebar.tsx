"use client";
import React from "react";
import NavBar from "@/components/NavBar";
import { useAuth } from "../context/auth";

const LayoutWithSidebar = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();

  if (!user) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen w-full ">
      <div className="mx-auto flex min-h-screen w-full max-w-[850px] flex-col md:flex-row">
        <NavBar />
        <main className="w-full min-w-0 flex-1 pb-[calc(9rem_+_env(safe-area-inset-bottom))] md:w-auto md:pb-0">
          {children}
        </main>
      </div>
    </div>
  );
};

export default LayoutWithSidebar;
