import { ResetPasswordForm } from './reset-password-form';

export const instant = false;

type Props = Readonly<{
  searchParams: Promise<{
    token?: string | string[];
    error?: string | string[];
  }>;
}>;

export default async function ResetPasswordPage({ searchParams }: Props) {
  const { token, error } = await searchParams;
  const tokenValue = !error && typeof token === 'string' ? token : undefined;

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <ResetPasswordForm token={tokenValue} />
      </div>
    </div>
  );
}
