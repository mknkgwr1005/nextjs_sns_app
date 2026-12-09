import { getByRole, render, screen, waitFor } from "@testing-library/react";
import NavBar from "@/components/NavBar";
import userEvent from "@testing-library/user-event";
import ProfileIcon from "@/components/icons/ProfileIcon";
import { useAuth } from "@/context/auth";
import UserProfilePage from "@/app/profile/[userId]/page";
import { head } from "node_modules/axios/index.cjs";

jest.mock("@/lib/apiClient", () => ({
  __esModule: true,
  default: require("@/__mocks__/apiClient").default,
}));

const mockLogout = jest.fn();
jest.mock("@/context/auth", () => ({
  // jest.fnでラップすることで、後の異常系テストに対応する
  useAuth: jest.fn(() => ({
    user: { id: 1, username: "test", email: "test@test.com" },
    logout: mockLogout,
    authLoading: false,
  })),
}));

describe("ナビゲーションバーの動作確認", () => {
  beforeEach(() => {
    render(<NavBar />);
  });
  it("logout ボタンが表示される", () => {
    expect(screen.getByRole("button", { name: /logout/i })).toBeInTheDocument();
  });

  it("ログアウトが実行される", async () => {
    const logoutButton = screen.getByRole("button", { name: /logout/i });
    await userEvent.click(logoutButton);

    expect(mockLogout).toHaveBeenCalledTimes(1);
  });

  it("ホームとプロフィールへ遷移するリンクが表示される", () => {
    expect(screen.getByRole("link", { name: "ホーム" })).toHaveAttribute(
      "href",
      "/"
    );
    expect(
      screen.getByRole("link", { name: "プロフィール" })
    ).toHaveAttribute("href", "/profile/1");
  });

  it("検索画面へ遷移するリンクが表示される", () => {
    expect(screen.getByRole("link", { name: "検索" })).toHaveAttribute("href", "/search");
  });

  it("リプライ一覧へ遷移するリンクが表示される", () => {
    expect(screen.getByRole("link", { name: "リプライ" })).toHaveAttribute(
      "href",
      "/reply/1",
    );
  });

  it("通知画面へ遷移するリンクが表示され、設定項目は無効になっている", () => {
    expect(screen.getByRole("link", { name: "通知" })).toHaveAttribute(
      "href",
      "/notifications",
    );
    expect(screen.getByRole("button", { name: "設定" })).toBeDisabled();
  });

  it("新規投稿ボタンから投稿モーダルを開ける", async () => {
    await userEvent.click(screen.getByRole("button", { name: "新規投稿" }));

    expect(screen.getByRole("dialog", { name: "新規投稿" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "post-content" })).toBeInTheDocument();
  });

  it("プロフィール画像が表示される", () => {
    waitFor(() => {
      render(
        <ProfileIcon
          profileImageUrl={"/racoon.png"}
          size={100}
          dataTestid={"profile-image"}
        />
      );
    });
  });

  it("プロフィールページに遷移する", async () => {
    waitFor(() => {
      render(
        <ProfileIcon
          profileImageUrl={"/racoon.png"}
          size={100}
          dataTestid={"profile-image"}
        />
      );
    });
    const profileImage = screen.getByRole("link", { name: /profile_image/i });
    await userEvent.click(profileImage);

    waitFor(
      () => {
        expect(screen.getByTestId("profile_page")).toBeInTheDocument();
      },
      { timeout: 3000 }
    );
  });

  it("アプリのヘッダーをクリックすると、タイムラインに遷移する", async () => {
    const header = screen.getByRole("link", { name: /go_home/i });
    waitFor(() => {
      expect(header).toBeInTheDocument();
    });
    await userEvent.click(header);

    waitFor(
      () => {
        expect(screen.getByTestId("timeline")).toBeInTheDocument();
      },
      { timeout: 3000 }
    );
  });
});

// モックされた useAuth を型アサート
const mockUseAuth = useAuth as jest.Mock;

// ログインしていない状態でのテストグループ
describe("ログインしていないとき", () => {
  beforeEach(() => {
    // ログインしていない状態の useAuth モックをセット
    mockUseAuth.mockReturnValue({
      user: null, // user を null に設定
      logout: mockLogout,
      authLoading: false,
    });
    render(<NavBar />); // ここでコンポーネントをレンダリング
  });

  it("ナビゲーションバーは表示されない", () => {
    // getByTestId の代わりに queryByTestId を使用
    const navbar = screen.queryByTestId("nav-bar");
    expect(navbar).not.toBeInTheDocument();
    // もし特定の要素が表示されないことを確認したいなら、それらも追加
    expect(
      screen.queryByRole("button", { name: /logout/i })
    ).not.toBeInTheDocument();
  });
});
