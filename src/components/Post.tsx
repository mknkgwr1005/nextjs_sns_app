import { Post as PostType } from "../types/Post";
import Link from "next/link";
import PostFooter from "./PostFooter";
import { PostDataType } from "../types/PostDataType";
import { PostStatusesData } from "../types/PostStatusesData";
import ProfileIcon from "./icons/ProfileIcon";
import { useInView } from "react-intersection-observer";
import { useEffect } from "react";

type Props = {
  postData: PostDataType;
  loginUserId: number | undefined;
  fetchLatestPost: () => void;
  postIds: number[];
  postStatuses: PostStatusesData;
  isLastPost?: boolean;
  loadMorePosts?: () => void;
};

const Post = (props: Props) => {
  const {
    postData,
    loginUserId,
    fetchLatestPost,
    postIds,
    postStatuses,
    isLastPost = false,
    loadMorePosts,
  } = props;

  const { ref, inView } = useInView({
    threshold: 0,
  });

  useEffect(() => {
    if (inView) {
      loadMorePosts?.();
    }
  }, [inView, loadMorePosts]);

  return (
    <div className="space-y-6" ref={isLastPost ? ref : undefined}>
      <div className="bg-white shadow-md rounded px-[40px] py-[20px] mb-4">
        {postData.type === "repost" ? (
          <header className="mb-4 text-gray-500">
            {" "}
            reposted by {postData.repostedBy.username}
          </header>
        ) : null}
        <div className="user-post mb-4">
          <div className="flex items-center mb-2">
            <Link href={`/profile/${postData.post.authorId}`}>
              <ProfileIcon
                profileImageUrl={
                  postData.post.author?.profile?.profileImageUrl ||
                  "/racoon.png"
                }
                dataTestid="profile-image"
                size={64}
              />
            </Link>
            <div className="ml-3 flex-1">
              <div>
                <h2 className="font-semibold text-md">
                  {postData.post.author.username}
                </h2>
                {postData.post.author.accountId && (
                  <p className="break-all text-sm text-gray-500">
                    @{postData.post.author.accountId}
                  </p>
                )}
              </div>
              <div className="text-gray-500 text-xs">
                {new Date(postData.post.createdAt).toLocaleString("ja-JP")}
              </div>
            </div>
          </div>
          <div>
            <p
              data-testid="post-data-content"
              className="text-gray-700 m-[10px]"
            >
              {postData.post.content}
            </p>
            {postData.post.mediaUrl ? (
              <img
                src={postData.post.mediaUrl}
                alt="Post media"
                style={{ maxWidth: "100%", height: "auto" }}
              />
            ) : null}
            {loginUserId !== undefined && (
              <PostFooter
                postId={postData.post.id}
                loginUserId={loginUserId}
                fetchLatestPost={fetchLatestPost}
                postIds={postIds}
                postStatuses={postStatuses}
                authorId={postData.post.authorId}
                content={postData.post.content}
              />
            )}
          </div>
        </div>
        <div>
          {postData.post.replies?.map((reply: PostType) => {
            return (
              <Post
                postData={{
                  type: "post",
                  createdAt: reply.createdAt,
                  post: reply,
                }}
                key={reply.id}
                loginUserId={loginUserId}
                fetchLatestPost={fetchLatestPost}
                postIds={postIds}
                postStatuses={postStatuses}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Post;
