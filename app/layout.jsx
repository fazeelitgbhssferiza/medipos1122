// app/layout.jsx
import "./globals.css";

export const metadata = {
  title: "MediPOS",
  description: "MediPOS - Medical Point of Sale System",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
