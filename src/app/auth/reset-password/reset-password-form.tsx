'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from '@/shared/schemas';
import { authClient } from '@/lib/auth-client';

import { Button, buttonVariants } from '@/components/ui/button';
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
import { PasswordInput } from '@/components/ui/password-input';

type Props = Readonly<{
  token?: string;
}>;

const INVALID_TOKEN_CODES = new Set(['INVALID_TOKEN', 'USER_NOT_FOUND']);

export function ResetPasswordForm({ token }: Props) {
  const router = useRouter();
  const [isInvalidLink, setIsInvalidLink] = useState(!token);

  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: ResetPasswordValues) => {
    if (!token) {
      setIsInvalidLink(true);
      return;
    }

    try {
      const { error } = await authClient.resetPassword({
        newPassword: values.password,
        token,
      });

      if (error) {
        if (error.code && INVALID_TOKEN_CODES.has(error.code)) {
          setIsInvalidLink(true);
          return;
        }

        if (error.code === 'COMMON_PASSWORD') {
          toast.error('Password is too common');
          return;
        }

        toast.error('Could not reset your password');
        return;
      }

      toast.success('Your password has been changed successfully.');
      router.replace('/auth/login?reset=success');
      router.refresh();
    } catch {
      toast.error('Could not reset your password');
    }
  };

  const { isSubmitting } = form.formState;

  if (isInvalidLink) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Invalid reset link</CardTitle>
          <CardDescription>
            This password reset link is invalid or has expired.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Link
            href="/auth/forgot-password"
            className={buttonVariants({ variant: 'default' })}
          >
            Request a new link
          </Link>
          <Link
            href="/auth/login"
            className={buttonVariants({ variant: 'outline' })}
          >
            Back to login
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Reset your password</CardTitle>
        <CardDescription>Enter your new password below</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid ? true : undefined}>
                  <FieldLabel htmlFor={field.name}>New Password</FieldLabel>
                  <PasswordInput
                    {...field}
                    id={field.name}
                    autoComplete="new-password"
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldDescription>
                    Must be at least 8 characters long.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="confirmPassword"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid ? true : undefined}>
                  <FieldLabel htmlFor={field.name}>
                    Confirm Password
                  </FieldLabel>
                  <PasswordInput
                    {...field}
                    id={field.name}
                    autoComplete="new-password"
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldDescription>
                    Confirm your new password.
                  </FieldDescription>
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
                      Resetting password
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                    </span>
                  )
                  : 'Reset password'}
              </Button>
              <FieldDescription className="text-center">
                <Link href="/auth/login">Back to login</Link>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
