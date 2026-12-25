import CustomerRegisterPage from "./RegisterForm";

export const dynamic = "force-dynamic";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  const safeNext =
    next && next.startsWith("/") && !next.startsWith("//")
      ? next
      : undefined;

  return <CustomerRegisterPage next={safeNext} />;
}
