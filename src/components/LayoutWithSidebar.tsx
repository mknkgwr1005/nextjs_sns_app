"use client";
import React, { useState, useEffect } from "react";
import NavBar from "@/components/NavBar";
import { useAuth } from "../context/auth";
import MenuBarIcon from "./icons/MenuBarIcon";

const LayoutWithSidebar = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [isMobile, setIsMobile] = useState(false);

  const changeBarClass = () => {
    if (isMobile) {
      return "flex flex-col min-w-screen bg-sky-300 w-[100%]";
    } else {
      return "flex min-h-screen bg-sky-300";
    }
  };

  const changeSize = () => {
    if (isMobile) {
      return "w-[100%]";
    } else {
      return "w-64";
    }
  };

  const screenWidth = window.innerWidth;
  // 初期レンダリング後に画面幅を取得する
  useEffect(() => {
    setIsMobile(screenWidth < 480); // モバイルのサイズの基準を480px以下に設定
  }, []); // 一度だけ実行するために空の依存配列

  if (!user) {
    return <>{children}</>;
  }

  return (
    <div className={changeBarClass()}>
      <aside className={changeSize()}>
        <NavBar isMobile={isMobile} />
      </aside>
      <main className="flex-1 grow-1">{children}</main>
    </div>
  );
};

export default LayoutWithSidebar;
