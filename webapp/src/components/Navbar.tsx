import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Link, useLocation } from 'react-router-dom';
import { useAccount } from 'wagmi';
import { Shield, Ticket, Send, CheckCircle, Home } from 'lucide-react';
import { useTickets } from '@/hooks/useTickets';

const Navbar = () => {
  const location = useLocation();
  const { isConnected } = useAccount();
  const { isGateKeeper } = useTickets();

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const linkClass = (path: string) => {
    const base = "flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-colors";
    if (isActive(path)) {
      return `${base} bg-primary/10 text-primary`;
    }
    return `${base} text-foreground/70 hover:text-foreground hover:bg-muted`;
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-lg bg-background/80 border-b border-border">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-primary" />
            <span className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              PrivySeat
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-2">
            <Link to="/" className={linkClass('/')}>
              <Home className="w-4 h-4" />
              Home
            </Link>

            <Link to="/book" className={linkClass('/book')}>
              <Ticket className="w-4 h-4" />
              Book Ticket
            </Link>

            <Link to="/my-tickets" className={linkClass('/my-tickets')}>
              <Ticket className="w-4 h-4" />
              My Tickets
            </Link>

            <Link to="/transfer" className={linkClass('/transfer')}>
              <Send className="w-4 h-4" />
              Transfer
            </Link>

            {isConnected && isGateKeeper && (
              <Link to="/validate" className={linkClass('/validate')}>
                <CheckCircle className="w-4 h-4" />
                Validate
              </Link>
            )}
          </div>
        </div>

        <ConnectButton />
      </div>
    </nav>
  );
};

export default Navbar;
