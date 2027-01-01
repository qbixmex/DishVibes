'use client';

import Link from 'next/link';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from '@/shared/schemas';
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

const FORGOT_PASSWORD_SUCCESS_MESSAGE =
  'If an account exists for that email, we have sent password reset instructions.';

export function ForgotPasswordForm({
  ...props
}: React.ComponentProps<typeof Card>) {
  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (values: ForgotPasswordValues) => {
    try {
      const { error } = await authClient.requestPasswordReset({
        email: values.email,
        redirectTo: '/auth/reset-password',
      });

      if (error) {
        if (error.status === 429) {
          toast.error('Too many requests. Please try again later.');
          return;
        }

        toast.error('Could not send the reset email');
        return;
      }

      toast.success(FORGOT_PASSWORD_SUCCESS_MESSAGE);
    } catch {
      toast.error('Could not send the reset email');
    }
  };

  const { isSubmitting } = form.formState;

  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle>Forgot your password?</CardTitle>
        <CardDescription>
          Enter your email to receive a password reset link
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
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
            <Field>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? (
                    <span className="inline-flex items-center gap-2">
                      Sending reset link
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                    </span>
                  )
                  : 'Send reset link'}
              </Button>
              <FieldDescription className="text-center">
                Remember your password?{' '}
                <Link href="/auth/login">Back to login</Link>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
