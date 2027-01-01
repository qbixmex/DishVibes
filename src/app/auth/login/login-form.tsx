'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from 'cn';
import { loginSchema, type LoginValues } from '@/shared/schemas';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import { USER_ROUTES } from '@/shared/constants/user.routes';
import { authClient } from '@/lib/auth-client';
import { hardRedirect } from '@/lib/navigation';
import { GoogleSignInButton } from '@/app/auth/(components)/google-sign-in-button';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';

type Props = React.ComponentProps<'div'> & Readonly<{
  next?: string;
  resetSuccess?: boolean;
  googleError?: string;
}>;

export function LoginForm({
  className,
  next,
  resetSuccess,
  googleError,
  ...props
}: Props) {
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onResendVerification = async () => {
    if (!unverifiedEmail) return;

    setIsResending(true);

    try {
      const { error } = await authClient.sendVerificationEmail({
        email: unverifiedEmail,
        callbackURL: '/auth/login',
      });

      if (error) {
        toast.error('Could not send the verification email');
        return;
      }

      toast.success('Verification email sent. Check your inbox');
    } catch {
      toast.error('Could not send the verification email');
    } finally {
      setIsResending(false);
    }
  };

  const onSubmit = async (values: LoginValues) => {
    setUnverifiedEmail(null);

    try {
      const { data, error } = await authClient.signIn.email({
        email: values.email,
        password: values.password,
      });

      if (error || !data?.user) {
        if (error?.code === 'EMAIL_NOT_VERIFIED') {
          setUnverifiedEmail(values.email);
          return;
        }

        toast.error('Incorrect Data');
        return;
      }

      const roles = data.user.roles ?? [];
      const isAdmin = roles.includes('admin');
      const defaultTarget = isAdmin
        ? ADMIN_ROUTES.DASHBOARD
        : USER_ROUTES.PROFILE;
      const canUseNext =
        typeof next === 'string' &&
        ((isAdmin && next.startsWith(ADMIN_ROUTES.ROOT)) ||
          (!isAdmin && next.startsWith(USER_ROUTES.PROFILE)));

      toast.success('Signed in successfully');
      hardRedirect(canUseNext ? next : defaultTarget);
    } catch {
      toast.error('Incorrect Data');
    }
  };

  const { isSubmitting } = form.formState;
  const googleCallbackURL =
    typeof next === 'string' && next.startsWith('/')
      ? `/auth/callback?next=${encodeURIComponent(next)}`
      : '/auth/callback';

  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>
            Enter your credentials below
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            {googleError && (
              <div
                role="alert"
                className="mb-4 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm"
              >
                <p className="font-medium">Could not sign in with Google.</p>
                <p className="text-muted-foreground">
                  {googleError === 'access_denied'
                    ? 'Access was denied. If the app is in Testing mode, add your Google email as a test user and try again.'
                    : 'Please try again.'}
                </p>
              </div>
            )}
            {resetSuccess && (
              <div
                role="status"
                className="mb-4 rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm"
              >
                <p className="font-medium">Your password has been reset.</p>
                <p className="text-muted-foreground">
                  You can now sign in with your new password.
                </p>
              </div>
            )}
            {unverifiedEmail && (
              <div
                role="alert"
                className="mb-4 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm"
              >
                <p className="font-medium">
                  Your email address is not verified.
                </p>
                <p className="text-muted-foreground">
                  Check your inbox for the verification link, or request a new
                  one.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={onResendVerification}
                  disabled={isResending}
                >
                  {isResending
                    ? 'Sending...'
                    : 'Resend verification email'}
                </Button>
              </div>
            )}
            <FieldGroup>
              <Controller
                name="email"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid ? true : undefined}>
                    <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      type="email"
                      autoComplete="email"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid ? true : undefined}>
                    <div className="flex items-center">
                      <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                      <Link
                        href="/auth/forgot-password"
                        className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                      >
                        Forgot your password ?
                      </Link>
                    </div>
                    <PasswordInput
                      {...field}
                      id={field.name}
                      autoComplete="current-password"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Field>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting
                    ? (
                      <span className="inline-flex items-center gap-2">
                        Logging in
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      </span>
                    )
                    : 'Login'}
                </Button>
                <GoogleSignInButton callbackURL={googleCallbackURL} />
                <FieldDescription className="text-center">
                  Don&apos;t have an account? <Link href="/auth/sign-up">Sign up</Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
