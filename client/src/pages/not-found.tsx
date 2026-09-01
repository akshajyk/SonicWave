import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-white mb-4">404</h1>
        <p className="text-white/40 mb-6">Page not found</p>
        <Link href="/" className="text-white/60 hover:text-white underline">Go Home</Link>
      </div>
    </div>
  );
}
