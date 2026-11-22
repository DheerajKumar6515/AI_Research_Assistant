import type { Metadata } from "next";
//import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
 import { ToastContainer} from 'react-toastify';

// const geistSans = Geist({
//   variable: "--font-geist-sans",
//   subsets: ["latin"],
// });

// const geistMono = Geist_Mono({
//   variable: "--font-geist-mono",
//   subsets: ["latin"],
// });

export const metadata: Metadata = {
  title: "AI Research Assistant",
  description: "Search, Research, Get Answers with real-time web intelligence",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`h-full antialiased`}
    >
     
      <body className=" min-h-full bg-[#0b0f19] text-gray-100 antialiased selection:bg-indigo-500 selection:text-white">
         <ToastContainer/>
         {children}
      </body>
    </html>
  );
}
