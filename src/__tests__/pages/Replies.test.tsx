import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useParams } from "next/navigation";
import RepliesPage from "@/app/reply/[userId]/page";
import { useAuth } from "@/context/auth";
import apiClient from "@/lib/apiClient";

jest.mock("next/navigation", () => ({ useParams: jest.fn() }));
jest.mock("@/context/auth", () => ({ useAuth: jest.fn() }));
jest.mock("@/lib/apiClient", () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));
jest.mock("@/components/Home", () => () => <p>ホーム画面</p>);

const mockGet = jest.mocked(apiClient.get);
const auth = {
  user: { id: 1, username: "Taro", email: "taro@example.test", accountId: "taro" },
  authLoading: false,
  login: jest.fn(),
  logout: jest.fn(),
};

beforeEach(() => {
  mockGet.mockReset();
  jest.mocked(useParams).mockReturnValue({ userId: "1" });
  jest.mocked(useAuth).mockReturnValue(auth);
});

it("読み込み後に返信本文と返信者のプロフィールリンクを表示する", async () => {
  mockGet.mockResolvedValue({
    data: [{
      id: 12,
      content: "こんにちは",
      createdAt: "2026-12-08T00:00:00.000Z",
      authorId: 2,
      author: { username: "Hanako", accountId: "hanako", profile: null },
      parent: { content: "元の投稿" },
    }],
  });
  render(<RepliesPage />);

  expect(screen.getByRole("status")).toHaveTextContent("読み込み中...");
  expect(await screen.findByRole("link", { name: /Hanako/ })).toHaveAttribute(
    "href",
    "/profile/2",
  );
  expect(screen.getByText("@hanako")).toBeInTheDocument();
  expect(screen.getByText("@taro")).toBeInTheDocument();
  expect(screen.queryByText(/ID: [12]/)).not.toBeInTheDocument();
  expect(screen.getByText("こんにちは")).toBeInTheDocument();
  expect(screen.queryByText("元の投稿")).not.toBeInTheDocument();
  const dialog = document.querySelector("dialog")!;
  dialog.showModal = jest.fn(() => dialog.setAttribute("open", ""));
  const replyButton = screen.getByRole("button", { name: /返信先の投稿を表示/ });
  expect(replyButton.previousElementSibling).toHaveTextContent("@taro");
  await userEvent.click(replyButton);
  expect(screen.getByRole("dialog", { name: "返信先の投稿" })).toHaveTextContent("元の投稿");
  expect(mockGet).toHaveBeenCalledWith("/posts/reply/1", expect.any(Object));
});

it("返信が0件の場合は空状態を表示する", async () => {
  mockGet.mockResolvedValue({ data: [] });
  render(<RepliesPage />);

  expect(await screen.findByText("リプライが見つかりませんでした。")).toBeInTheDocument();
});

it("取得に失敗するとエラーを表示する", async () => {
  mockGet.mockRejectedValue(new Error("Request failed"));
  render(<RepliesPage />);

  expect(await screen.findByRole("alert")).toHaveTextContent("一覧の取得に失敗しました。");
});

it("未ログインの場合はホームを表示し、一覧を要求しない", () => {
  jest.mocked(useAuth).mockReturnValue({ ...auth, user: null });
  render(<RepliesPage />);

  expect(screen.getByText("ホーム画面")).toBeInTheDocument();
  expect(mockGet).not.toHaveBeenCalled();
});

it("他ユーザーのURLでは一覧を要求しない", () => {
  jest.mocked(useParams).mockReturnValue({ userId: "2" });
  render(<RepliesPage />);

  expect(screen.getByRole("alert")).toBeInTheDocument();
  expect(mockGet).not.toHaveBeenCalled();
});
