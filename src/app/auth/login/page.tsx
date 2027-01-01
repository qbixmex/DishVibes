import { LoginForm } from "./login-form";

export const instant = false;

type Props = Readonly<{
  searchParams: Promise<{ next?: string | string[]; reset?: string | string[] }>;
}>;

export default async function LoginPage({ searchParams }: Props) {
  const { next, reset } = await searchParams;
  const nextPath = typeof next === "string" ? next : undefined;
  const resetSuccess = reset === "success";

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <LoginForm next={nextPath} resetSuccess={resetSuccess} />
      </div>
    </div>
  );
}
