"use client";
import React, { type SubmitEvent } from "react";
import { isAxiosError } from "axios";
import Head from "next/head";
import { useState } from "react";
import apiClient from "../../lib/apiClient";
import { useRouter } from "next/navigation";
import SpinningIcon from "@/components/icons/SpinningIcon";

const Signup = () => {
  const [accountId, setAccountId] = useState<string>("");
  const [username, setusername] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const submit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");

    try {
      setLoading(true);
      await apiClient.post("/auth/register", {
        username,
        accountId,
        email,
        password,
      });
      router.push("/login");
    } catch (error) {
      const message = isAxiosError<{ error: string }>(error)
        ? error.response?.data.error
        : undefined;
      if (message === "Invalid account ID") {
        setErrorMsg("アカウントIDは半角英数字、_、- の3〜32文字で入力してください。");
      } else if (message === "Account ID already exists") {
        setErrorMsg("このアカウントIDはすでに使われています。");
      } else if (message === "Invalid email address") {
        setErrorMsg("入力されたメールアドレスの形式が正しくありません。");
      } else if (message === "Invalid password") {
        setErrorMsg("入力されたパスワードの形式が正しくありません。");
      } else if (message === "You are already registered") {
        setErrorMsg("すでに登録されています。");
      } else if (message === "Invalid Value") {
        setErrorMsg("正しい値を入力してください。");
      } else {
        setErrorMsg("登録できませんでした。時間をおいてもう一度お試しください。");
      }
    } finally {
      setLoading(false);
    }
  };
  return (
    <div
      style={{ height: "88vh" }}
      className="flex flex-col justify-center bg-[var(--color-background)] py-12 sm:px-6 lg:px-8"
    >
      <Head>
        <title>新規作成</title>
      </Head>
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="text-center text-3xl font-extrabold text-gray-900">
          アカウントを作成
        </h2>
      </div>
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form onSubmit={submit}>
            <div>
              {errorMsg ? (
                <p className="text-red-400 font-bold" data-testid="errorMsg">
                  {errorMsg}
                </p>
              ) : null}
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700"
              >
                お名前
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-base shadow-sm focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setusername(e.target.value);
                }}
              />
              <label
                htmlFor="accountId"
                className="block text-sm font-medium text-gray-700"
              >
                アカウントID
              </label>
              <input
                id="accountId"
                name="accountId"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                maxLength={32}
                aria-describedby="accountId-hint"
                required
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-base shadow-sm focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setAccountId(e.target.value);
                }}
              />
              <p id="accountId-hint" className="mt-1 text-sm text-gray-600">
                半角英数字・_・- の3〜32文字。英字は小文字で登録されます。
              </p>
            </div>
            <div className="mt-6">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                メールアドレス
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-base shadow-sm focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setEmail(e.target.value);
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
                autoComplete="new-password"
                required
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-base shadow-sm focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setPassword(e.target.value);
                }}
              />
            </div>
            <div className="mt-6">
              <button
                aria-label="signup"
                type="submit"
                disabled={loading}
                className="buttonBase buttonPrimary w-full"
              >
                {loading ? (
                  <div className="flex justify-center">
                    <SpinningIcon className="size-6 animate-spin" />
                    登録中・・・
                  </div>
                ) : (
                  <div>新規登録</div>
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
};

export default Signup;
