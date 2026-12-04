import apiClient from "./apiClient";
import { isSupabaseConfigured, supabase } from "./supabaseClient";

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
      if (!isSupabaseConfigured) {
        throw new Error(
          "画像投稿には NEXT_PUBLIC_SUPABASE_URL と NEXT_PUBLIC_SUPABASE_ANON_KEY の設定が必要です",
        );
      }

      const filePath = `${crypto.randomUUID()}.${imageFile.name.split(".").pop()}`;
      const { error } = await supabase.storage
        .from("post-images")
        .upload(filePath, imageFile, {
          cacheControl: "3600",
          upsert: false,
        });
      if (error) throw error;

      const { data: publicUrlData } = supabase.storage
        .from("post-images")
        .getPublicUrl(filePath);
      mediaUrl = publicUrlData.publicUrl;
    }
  }

  return apiClient.post("/posts/post", { content, mediaUrl });
};
