import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PostDetailClient } from "@/components/community/PostDetailClient";
import { getCurrentUserOptional } from "@/lib/auth/server";
import {
  getCommunityPostById,
  listPostComments,
} from "@/services/communityService";

export const metadata: Metadata = {
  title: "Discussion | GameVault 2.0",
  description: "Read and participate in GameVault community discussions.",
};

export default async function CommunityPostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUserOptional();

  const [post, commentsResult] = await Promise.all([
    getCommunityPostById(id, user?.id ?? null),
    listPostComments(id, { page: 1, pageSize: 100 }),
  ]);

  if (!post) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          href="/community"
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-400 transition-colors hover:text-[#f5f5f5]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Community
        </Link>
      </div>

      <PostDetailClient
        initialPost={post}
        initialComments={commentsResult.items}
        currentUserId={user?.id ?? null}
      />
    </div>
  );
}
