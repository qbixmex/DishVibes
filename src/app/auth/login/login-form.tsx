'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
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

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginValues) => {
    try {
      const { data, error } = await authClient.signIn.email({
        email: values.email,
        password: values.password,
      });

      if (error || !data?.user) {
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
      router.replace(canUseNext ? next : defaultTarget);
      router.refresh();
    } catch {
      toast.error('Incorrect Data');
    }
  };

  const { isSubmitting } = form.formState;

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
                      <a
                        href="#"
                        className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                      >
                        Forgot your password ?
                      </a>
                    </div>
                    <Input
                      {...field}
                      id={field.name}
                      type="password"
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
