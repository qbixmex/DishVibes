import { VerifyEmail } from './verify-email';

export const instant = false;

type Props = Readonly<{
  searchParams: Promise<{ token?: string | string[] }>;
}>;

export default async function VerifyEmailPage({ searchParams }: Props) {
  const { token } = await searchParams;
  const tokenValue = typeof token === 'string' ? token : undefined;

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <VerifyEmail token={tokenValue} />
      </div>
    </div>
  );
}
