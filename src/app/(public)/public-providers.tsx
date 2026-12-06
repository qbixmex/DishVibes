import type { FC, ReactNode } from 'react';
import { ThemeProvider } from 'next-themes';
import { Toaster } from 'sonner';
import { TooltipProvider } from "@/components/ui/tooltip";
import { OrderHydrator } from '@/shared/components/order-hydrator';

type Props = Readonly<{ children: ReactNode; }>;

export const PublicProviders: FC<Props> = ({ children }) => {
  return (
    <TooltipProvider>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        {children}
        <OrderHydrator />
      </ThemeProvider>
      <Toaster
        position="top-right"
        toastOptions={{ style: { width: 400 } }}
        richColors
        duration={3000}
        theme='system'
      />
    </TooltipProvider>
  );
};
