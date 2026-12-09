import apiClient from "@/lib/apiClient";
import { PostDataType } from "@/types/PostDataType";

type FetchLatestPostsArgs = {
  postLength: number;
  showAllUsers: boolean;
  signal?: AbortSignal;
};

export const fetchLatestPosts = async ({
  postLength,
  showAllUsers,
  signal,
}: FetchLatestPostsArgs): Promise<PostDataType[]> => {
  const endpoint = showAllUsers
    ? "/posts/get_latest_post"
    : "/posts/get_following_post";

  const { data } = await apiClient.get<PostDataType[]>(endpoint, {
    params: { postLength },
    signal,
  });

  return data;
};

