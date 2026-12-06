import type { FC, ReactNode } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";

type Props = Readonly<{ children: ReactNode }>;

export const AdminProviders: FC<Props> = ({ children }) => {
  return (
    <TooltipProvider>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        {children}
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
