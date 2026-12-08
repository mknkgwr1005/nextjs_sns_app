import apiClient from "./apiClient";

export const POST_CREATED_EVENT = "post-created";

type CreatePostParams = {
  content: string;
  imageFile: File | null;
  imagePreviewUrl: string;
  shouldStartMocks: boolean;
};

export const createPost = async ({
  content,
  imageFile,
  imagePreviewUrl,
  shouldStartMocks,
}: CreatePostParams) => {
  let mediaUrl = "";

  if (imageFile) {
    if (shouldStartMocks) {
      mediaUrl = imagePreviewUrl;
    } else {
      const signedUrlResponse = await apiClient.post(
        "/posts/upload_signed_url",
        {
          fileName: imageFile.name,
          contentType: imageFile.type || "application/octet-stream",
        },
      );

      const { signedUrl, publicUrl } = signedUrlResponse.data;

      const uploadResponse = await fetch(signedUrl, {
        method: "PUT",
        headers: {
          "Content-Type": imageFile.type || "application/octet-stream",
        },
        body: imageFile,
      });

      if (!uploadResponse.ok) {
        throw new Error("署名URLへの画像アップロードに失敗しました");
      }

      mediaUrl = publicUrl;
    }
  }

  return apiClient.post("/posts/post", { content, mediaUrl });
};
