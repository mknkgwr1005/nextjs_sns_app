import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PostModal from "@/components/Modals/PostModal";
import { commonContext } from "@/context/context";
import apiClient from "@/lib/apiClient";

jest.mock("@/lib/apiClient", () => ({
  __esModule: true,
  default: require("@/__mocks__/apiClient").default,
}));

describe("PostModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("投稿を送信し、成功後に閉じる", async () => {
    const onClose = jest.fn();
    render(
      <commonContext.Provider
        value={{
          shouldStartMocks: false,
          testCredentials: {
            email: "testuser@example.com",
            password: "testuser",
          },
        }}
      >
        <PostModal isOpen onClose={onClose} />
      </commonContext.Provider>,
    );

    await userEvent.type(
      screen.getByRole("textbox", { name: "post-content" }),
      "Modal post",
    );
    await userEvent.click(screen.getByRole("button", { name: "post" }));

    await waitFor(() => {
      expect(apiClient.post).toHaveBeenCalledWith("/posts/post", {
        content: "Modal post",
        mediaUrl: "",
      });
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("画像を添付してプレビューを表示できる", () => {
    global.URL.createObjectURL = jest.fn(() => "blob:post-preview");
    render(
      <commonContext.Provider
        value={{
          shouldStartMocks: true,
          testCredentials: {
            email: "testuser@example.com",
            password: "testuser",
          },
        }}
      >
        <PostModal isOpen onClose={jest.fn()} />
      </commonContext.Provider>,
    );

    const image = new File(["image"], "photo.png", { type: "image/png" });
    fireEvent.change(screen.getByTestId("image-file"), {
      target: { files: [image] },
    });

    expect(screen.getByAltText("投稿する画像")).toBeInTheDocument();
  });
});
