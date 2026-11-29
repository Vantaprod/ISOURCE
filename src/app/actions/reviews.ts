"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { logAudit } from "@/lib/audit";
import { analyzeSentiment } from "@/lib/sentiment";

export async function submitReview(prevState: any, formData: FormData) {
  try {
    const session = await getSession();
    if (!session?.userId) return { error: "You must be logged in to leave a review." };

    const productId = formData.get("productId") as string;
    const rating = Number(formData.get("rating"));
    const comment = formData.get("comment") as string;

    if (!rating || rating < 1 || rating > 5) return { error: "Please select a valid rating." };
    if (!comment || comment.length < 5) return { error: "Review must be at least 5 characters." };

    // Run Automated Sentiment Analysis
    const sentiment = analyzeSentiment(comment);
    
    // Auto-approve ONLY if rating is >= 4 and sentiment is Positive and NOT spam
    const isAutoApproved = rating >= 4 && sentiment.label === "Positive" && !sentiment.isSpam;

    await prisma.productReview.create({
      data: {
        productId,
        userId: session.userId,
        rating,
        comment,
        isPublished: isAutoApproved
      }
    });

    revalidatePath(`/product/${productId}`);
    
    if (isAutoApproved) {
      return { success: true, message: "Review published successfully!" };
    } else {
      return { success: true, message: "Review submitted! It is pending admin review." };
    }
  } catch (error: any) {
    return { error: error.message || "Failed to submit review" };
  }
}

export async function moderateReview(reviewId: string, isPublished: boolean, productId: string) {
  try {
    await prisma.productReview.update({
      where: { id: reviewId },
      data: { isPublished }
    });

    await logAudit({
      action: isPublished ? "ADMIN_REVIEW_APPROVED" : "ADMIN_REVIEW_REJECTED",
      entityType: "ProductReview",
      entityId: reviewId,
      metadata: { isPublished }
    });

    revalidatePath(`/admin/moderation/${productId}`);
    revalidatePath(`/product/${productId}`);
    return { success: true };
  } catch (error) {
    return { error: "Failed to moderate review" };
  }
}