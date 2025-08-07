'use client';
import { Geist, Geist_Mono } from "next/font/google";
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import "./globals.css";
import Header from "@/components/Header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Check if token is expired
  const isTokenExpired = () => {
    const tokenTimestamp = localStorage.getItem("tokenTimestamp");
    if (!tokenTimestamp) return true;
    
    const oneHour = 60 * 60 * 1000; // 1 hour in milliseconds
    const currentTime = Date.now();
    const tokenTime = parseInt(tokenTimestamp);
    
    return (currentTime - tokenTime) > oneHour;
  };

  // Check authentication status
  const checkAuth = () => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("role");
    
    if (!token || !user || isTokenExpired()) {
      // Clear expired/invalid data
      localStorage.clear();
      return false;
    }
    
    return true;
  };

  useEffect(() => {
    // Public routes that don't require authentication
    const publicRoutes = ['/'];
    const isPublicRoute = publicRoutes.includes(pathname);

    if (isPublicRoute) {
      setIsAuthenticated(false);
      setIsLoading(false);
      return;
    }

    // Check authentication for protected routes
    const authenticated = checkAuth();
    
    if (!authenticated) {
      // Redirect to login if not authenticated
      router.push('/');
      return;
    }

    setIsAuthenticated(authenticated);
    setIsLoading(false);

    // Set up interval to check token expiration every minute
    const tokenCheckInterval = setInterval(() => {
      if (!checkAuth()) {
        router.push('/');
      }
    }, 60000);

    // Cleanup interval
    return () => {
      clearInterval(tokenCheckInterval);
    };
  }, [pathname, router]);

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <html lang="en">
        <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
          <div className="min-h-screen bg-gradient-to-br from-[#2C3930] to-[#1a221c] flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-[#A27B5C] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-[#DCD7C9] text-lg font-medium">Loading...</p>
            </div>
          </div>
        </body>
      </html>
    );
  }

  // Determine if header should be shown
  const showHeader = pathname !== '/' && isAuthenticated;

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {showHeader && <Header />}
        {children}
      </body>
    </html>
  );
}