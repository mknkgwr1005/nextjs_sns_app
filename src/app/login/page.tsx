"use client";
import { useRouter } from "next/navigation";
import React, { useEffect, useState, useContext } from "react";
import apiClient from "../../lib/apiClient";
import { useAuth } from "../../context/auth";
import { commonContext } from "../../context/context";
import Cookies from "js-cookie";
import SpinningIcon from "@/components/icons/SpinningIcon";

function Login() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState<string>("");
  const [errormsg, setErrorMsg] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { testCredentials, shouldStartMocks } = useContext(commonContext);
  const router = useRouter();

  useEffect(() => {
    // モックを使用する場合はテストアカウントを自動入力
    if (shouldStartMocks) {
      setIdentifier(testCredentials.email);
      setPassword(testCredentials.password);
    }
  }, [shouldStartMocks, testCredentials.email, testCredentials.password]);

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!identifier.trim() || !password) {
      return setErrorMsg("メールアドレスまたはアカウントIDと、パスワードを入力してください。");
    }
    try {
      setErrorMsg("");
      setLoading(true);
      const response = await apiClient.post(
        "/auth/login",
        {
          identifier: identifier.trim(),
          password,
        },
        {
          withCredentials: true, // クッキーを送信するために必要
        },
      );
      const token = response.data.token;
      Cookies.set("token", token, { expires: 7 });
      login(token);
      setLoading(false);
      router.push("/");
    } catch (error: any) {
      setLoading(false);
      let errorMessage = "サーバーエラーが発生しました";

      if (error.response?.data?.error) {
        const message = error.response.data.error;
        if (message === "your email address or password is not registered") {
          errorMessage = "メールアドレス・アカウントID、またはパスワードが間違っています";
        } else {
          errorMessage = "サーバーエラー：" + message;
        }
      } else if (error.message) {
        errorMessage = "エラー：" + error.message;
      }

      setErrorMsg(errorMessage);
    }
  };
  return (
    <div
      style={{ height: "88vh" }}
      className="flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-[var(--color-background)]"
    >
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          アカウントにログイン
        </h2>
      </div>
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {errormsg ? (
            <p className="text-red-400 font-bold" data-testid="errorMsg">
              {errormsg}
            </p>
          ) : null}
          <form onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="identifier"
                className="block text-sm font-medium text-gray-700"
              >
                メールアドレスまたはアカウントID
              </label>
              <input
                id="identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={identifier}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-base focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setIdentifier(e.target.value);
                }}
              />
            </div>
            <div className="mt-6">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700"
              >
                パスワード
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-base focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setPassword(e.target.value);
                }}
              />
            </div>
            <div className="mt-6">
              <button
                type="submit"
                aria-label="login"
                className="buttonBase buttonPrimary w-full"
                disabled={loading}
              >
                {loading ? (
                  <div
                    className="flex justify-center items-center gap-2"
                    data-testid="loading-icon"
                  >
                    <SpinningIcon className="size-6 animate-spin" />
                    ログイン中・・・
                  </div>
                ) : (
                  <div
                    className="flex justify-center"
                    data-testid="finished-loading"
                  >
                    ログイン
                  </div>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
      <div className="flex justify-center m-[10px]">
        <button
          aria-label="go-back"
          className="buttonBase buttonPrimary text-sm"
          onClick={() => router.push("/")}
        >
          戻る
        </button>
      </div>
    </div>
  );
}

export default Login;
