import type { Metadata, Viewport } from "next";
import { bagoss, sohne } from "@/shared/assets/fonts";
import { SmoothScrollProvider } from "@/shared/providers/smooth-scroll-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Juicebox – Get a reality check",
    template: "%s – Juicebox",
  },
  description: "Compare your thoughts on technology with current industry opinions.",
};

export const viewport: Viewport = {
  themeColor: "#0c0d10",
  colorScheme: "dark",
  viewportFit: "cover",
  // Shrinks the layout viewport when the on-screen keyboard opens, so the form input stays visible.
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bagoss.variable} ${sohne.variable}`}>
      <body>
        <noscript>
          <style>{"[data-js-hidden]{visibility:visible!important}"}</style>
        </noscript>
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
