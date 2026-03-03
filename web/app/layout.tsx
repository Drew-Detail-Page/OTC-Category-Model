import "./globals.css";

export const metadata = {
  title: "Quest Model Intake",
  description: "Upload MSS, SOV, and VC inputs for the Quest model."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
