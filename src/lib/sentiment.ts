export function analyzeSentiment(text: string): { score: number, label: "Positive" | "Neutral" | "Negative", isSpam: boolean } {
  const t = text.toLowerCase();
  
  const positiveWords = ["good", "great", "excellent", "love", "amazing", "perfect", "quality", "fast", "recommend", "happy", "best", "awesome", "nice"];
  const negativeWords = ["bad", "terrible", "awful", "hate", "broke", "broken", "slow", "scam", "poor", "waste", "worst", "disappointed", "fake"];
  const spamWords = ["http", "www", "click here", "buy now", "discount code", "promo", "telegram", "whatsapp"];

  let score = 0;
  positiveWords.forEach(w => { if (t.includes(w)) score += 1; });
  negativeWords.forEach(w => { if (t.includes(w)) score -= 1; });

  const isSpam = spamWords.some(w => t.includes(w));
  
  let label: "Positive" | "Neutral" | "Negative" = "Neutral";
  if (score > 0) label = "Positive";
  if (score < 0) label = "Negative";

  return { score, label, isSpam };
}