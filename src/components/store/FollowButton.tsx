"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toggleFollowStore } from "@/app/actions/store-follow";

export function FollowButton({ vendorId, initialIsFollowing }: { vendorId: string, initialIsFollowing: boolean }) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleFollow = () => {
    startTransition(async () => {
      const res = await toggleFollowStore(vendorId);
      if (res.success) {
        setIsFollowing(res.isFollowing!);
        router.refresh(); // Refreshes the follower count on the page
      } else {
        alert(res.error || "Please log in to follow.");
      }
    });
  };

  return (
    <button 
      onClick={handleFollow}
      disabled={isPending}
      className={`px-6 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors disabled:opacity-50 ${
        isFollowing 
          ? "bg-slate-100 text-slate-700 hover:bg-slate-200" 
          : "bg-[#f97316] text-white hover:bg-orange-600"
      }`}
    >
      <Heart className={`h-4 w-4 ${isFollowing ? "fill-current" : ""}`} /> 
      {isPending ? "Loading..." : isFollowing ? "Following" : "Follow Store"}
    </button>
  );
}