import "./globals.css";

export const metadata = {
  title: "DB → ERD Visualizer",
  description: "Paste SQL and get an editable ER diagram",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <div className="min-h-screen">{children}</div>
      </body>
    </html>
  );
}
