"use client";
import Image from "next/image";
import React, { useContext, useEffect, useState } from "react";
import { commonContext } from "../../context/context";
import { createPost, POST_CREATED_EVENT } from "../../lib/createPost";
import ImageIcon from "../icons/ImageIcon";

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

const PostModal = ({ isOpen, onClose }: Props) => {
  const [postText, setPostText] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { shouldStartMocks } = useContext(commonContext);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl && typeof URL.revokeObjectURL === "function") {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  const resetForm = () => {
    setPostText("");
    setImageFile(null);
    setImagePreviewUrl("");
    setErrorMessage("");
  };

  const handleClose = () => {
    if (isSubmitting) return;
    resetForm();
    onClose();
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setImageFile(file);
    setImagePreviewUrl(file ? URL.createObjectURL(file) : "");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!postText.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage("");
    try {
      const response = await createPost({
        content: postText,
        imageFile,
        imagePreviewUrl,
        shouldStartMocks,
      });
      window.dispatchEvent(
        new CustomEvent(POST_CREATED_EVENT, { detail: response.data }),
      );
      resetForm();
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "投稿に失敗しました",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="post-modal-title"
        className="max-h-[90vh] w-full max-w-[650px] overflow-y-auto rounded-lg bg-[var(--color-surface)] shadow-xl"
      >
        <header className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-4">
          <h2
            id="post-modal-title"
            className="text-lg font-semibold text-[var(--color-text)]"
          >
            新規投稿
          </h2>
          <button
            type="button"
            aria-label="close-button"
            className="buttonBase buttonSecondary"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            ×
          </button>
        </header>

        <form className="space-y-4 p-6" onSubmit={handleSubmit}>
          <textarea
            aria-label="post-content"
            autoFocus
            className="h-32 w-full resize-none rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            placeholder="What's on your mind?"
            value={postText}
            onChange={(event) => setPostText(event.target.value)}
          />

          {imagePreviewUrl && (
            <Image
              alt="投稿する画像"
              src={imagePreviewUrl}
              width={160}
              height={160}
              unoptimized
              className="max-h-40 w-auto rounded-md object-cover"
            />
          )}

          {errorMessage && (
            <p role="alert" className="font-medium text-red-600">
              {errorMessage}
            </p>
          )}

          <div className="flex items-center justify-between">
            <label className="flex cursor-pointer items-center gap-2 text-[var(--color-text-muted)] hover:text-[var(--color-primary)]">
              <ImageIcon className="size-6" />
              <span>画像を追加</span>
              <input
                aria-label="post-image"
                data-testid="image-file"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handleImageChange}
              />
            </label>
            <button
              type="submit"
              aria-label="post"
              className="buttonBase buttonPrimary"
              disabled={!postText.trim() || isSubmitting}
            >
              {isSubmitting ? "投稿中..." : "投稿"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default PostModal;
