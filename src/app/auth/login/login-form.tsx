'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { cn } from 'cn';
import { loginSchema, type LoginValues } from '@/shared/schemas';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import { USER_ROUTES } from '@/shared/constants/user.routes';
import { authClient } from '@/lib/auth-client';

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

type Props = React.ComponentProps<'div'> & Readonly<{
  next?: string;
}>;

export function LoginForm({ className, next, ...props }: Props) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginValues) => {
    setServerError(null);

    try {
      const { data, error } = await authClient.signIn.email({
        email: values.email,
        password: values.password,
      });

      if (error || !data?.user) {
        if (error?.status === 403 && error.code === 'EMAIL_NOT_VERIFIED') {
          setServerError(
            'Please verify your email address before signing in.',
          );
          return;
        }

        if (error?.status === 403) {
          setServerError(
            error.message || 'Your account is not allowed to sign in.',
          );
          return;
        }

        if (error?.status === 401) {
          setServerError('Invalid email or password.');
          return;
        }

        setServerError(error?.message || 'Could not sign in. Please try again.');
        return;
      }

      const roles = data.user.roles ?? [];
      const isAdmin = roles.includes('admin');
      const defaultTarget = isAdmin
        ? ADMIN_ROUTES.DASHBOARD
        : USER_ROUTES.PROFILE;
      const canUseNext =
        typeof next === 'string' &&
        ((isAdmin && next.startsWith('/admin')) ||
          (!isAdmin && next.startsWith(USER_ROUTES.PROFILE)));

      router.replace(canUseNext ? next : defaultTarget);
      router.refresh();
    } catch {
      setServerError('Could not sign in. Please try again.');
    }
  };

  const { errors, isSubmitting } = form.formState;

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
            <FieldGroup>
              <Field data-invalid={errors.email ? true : undefined}>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  {...form.register('email')}
                />
                {errors.email && <FieldError errors={[errors.email]} />}
              </Field>
              <Field data-invalid={errors.password ? true : undefined}>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <a
                    href="#"
                    className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                  >
                    Forgot your password ?
                  </a>
                </div>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  aria-invalid={Boolean(errors.password)}
                  {...form.register('password')}
                />
                {errors.password && <FieldError errors={[errors.password]} />}
              </Field>
              {serverError && (
                <p role="alert" className="text-sm text-destructive">
                  {serverError}
                </p>
              )}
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
