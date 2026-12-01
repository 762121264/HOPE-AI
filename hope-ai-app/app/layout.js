import "./globals.css";

export const metadata = {
  title: "HOPE AI",
  description: "A helpful AI assistant powered by OpenAI, with web research.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
