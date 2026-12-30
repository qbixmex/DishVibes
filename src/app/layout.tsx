import type { FC } from "react";
import { montserrat, openSans, robotoMono } from "./fonts";
import { ThemeProvider } from "@/shared/components/theme-provider";
import { cn } from "@/lib/utils";
import "./globals.css";

const cssClasses = [
  "antialiased",
  "font-sans",
  montserrat.variable,
  openSans.variable,
  robotoMono.variable,
];

type Props = Readonly<LayoutProps<"/">>;

const RootLayout: FC<Props> = ({ children }) => {
  return (
    <html
      lang="es"
      className={cn(cssClasses)}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
};

export default RootLayout;
