import "./globals.css";
import AuthSessionProvider from "./providers/SessionProvider";

export const metadata = {
  title: "Cold Email Automation",
  description: "Send personalized cold emails via Gmail",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-gray-100 text-gray-900 antialiased">
        <AuthSessionProvider>
          {children}
        </AuthSessionProvider>
      </body>
    </html>
  );
}
