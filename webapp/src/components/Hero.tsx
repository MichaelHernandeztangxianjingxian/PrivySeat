import { Button } from '@/components/ui/button';
import { Shield, Lock, Eye, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import cinemaBg from '@/assets/cinema-bg.jpg';

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Cinema Background */}
      <div 
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `url(${cinemaBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-gradient-hero opacity-95" />
      </div>

      {/* Grid Overlay */}
      <div className="absolute inset-0 z-0 opacity-20">
        <div className="h-full w-full" style={{
          backgroundImage: 'linear-gradient(hsl(263 70% 50% / 0.1) 1px, transparent 1px), linear-gradient(90deg, hsl(263 70% 50% / 0.1) 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }} />
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-32 relative z-10">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 backdrop-blur-sm animate-pulse-glow">
            <Shield className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">Privacy-First Blockchain Ticketing</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-5xl md:text-7xl font-bold leading-tight">
            <span className="bg-gradient-primary bg-clip-text text-transparent">
              Your Identity,
            </span>
            <br />
            <span className="text-foreground">Your Privacy, Protected</span>
          </h1>

          {/* Subheading */}
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
            Experience the future of event ticketing with FHE-powered privacy protection.
            Your seat information stays encrypted, transferable, and always under your control.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link to="/book">
              <Button size="lg" className="bg-gradient-primary hover:shadow-glow transition-all duration-300 group">
                <Lock className="w-5 h-5 mr-2 group-hover:animate-pulse" />
                Get Started
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="border-primary/30 hover:bg-primary/10">
              <Eye className="w-5 h-5 mr-2" />
              Learn More
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-6 pt-12 max-w-4xl mx-auto">
            <div className="space-y-2">
              <div className="text-3xl md:text-4xl font-bold text-primary">100%</div>
              <div className="text-sm text-muted-foreground">FHE Encrypted</div>
            </div>
            <div className="space-y-2">
              <div className="text-3xl md:text-4xl font-bold text-accent">
                <Send className="w-8 h-8 md:w-10 md:h-10 mx-auto" />
              </div>
              <div className="text-sm text-muted-foreground">P2P Transferable</div>
            </div>
            <div className="space-y-2">
              <div className="text-3xl md:text-4xl font-bold text-primary-glow">Zero</div>
              <div className="text-sm text-muted-foreground">Data Exposure</div>
            </div>
            <div className="space-y-2">
              <div className="text-3xl md:text-4xl font-bold text-primary">Zama</div>
              <div className="text-sm text-muted-foreground">FHE Powered</div>
            </div>
          </div>
        </div>
      </div>

      {/* Animated Gradient Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
    </section>
  );
};

export default Hero;
