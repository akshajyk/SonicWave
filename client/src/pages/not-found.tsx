import { Button } from "@/components/ui/button";
import { Radio, Home } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mx-auto mb-8 border border-primary/20">
          <Radio className="w-10 h-10 text-primary" />
        </div>
        <h1 className="font-display font-bold text-6xl text-foreground mb-4">404</h1>
        <p className="text-muted-foreground mb-2 text-lg">Signal Lost</p>
        <p className="text-sm text-muted-foreground/70 mb-8">
          The frequency you're looking for doesn't exist or has been moved.
        </p>
        <Link href="/">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20">
            <Home className="w-4 h-4 mr-2" />
            Return to Base
          </Button>
        </Link>
      </div>
    </div>
  );
}
