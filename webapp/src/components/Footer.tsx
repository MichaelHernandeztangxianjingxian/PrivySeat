import { Shield, Github } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="py-12 border-t border-border">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary" />
            <span className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              PrivySeat
            </span>
          </div>

          <div className="text-center md:text-left text-muted-foreground text-sm">
            © 2025 PrivySeat. Built on blockchain for your privacy.
          </div>

          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <a
              href="https://github.com/MichaelHernandeztangxianjingxian/PrivySeat"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-foreground transition-colors"
            >
              <Github className="w-5 h-5" />
              <span>GitHub</span>
            </a>
            <Link to="/docs" className="hover:text-foreground transition-colors">Docs</Link>
            <a href="https://www.zama.ai/" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">Zama</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
