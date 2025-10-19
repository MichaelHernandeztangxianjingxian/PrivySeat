import { Shield, Lock, Eye, CheckCircle, Fingerprint, Wallet } from 'lucide-react';
import { Card } from '@/components/ui/card';

const features = [
  {
    icon: Shield,
    title: 'Zero-Knowledge Proofs',
    description: 'Verify ticket ownership without revealing your identity or seat information to anyone.',
  },
  {
    icon: Lock,
    title: 'End-to-End Encryption',
    description: 'Your personal data is encrypted on the blockchain, accessible only by you.',
  },
  {
    icon: Eye,
    title: 'Anonymous Attendance',
    description: 'Attend events without exposing your identity to organizers or other attendees.',
  },
  {
    icon: CheckCircle,
    title: 'Verifiable Authenticity',
    description: 'Blockchain verification ensures your ticket is genuine, eliminating counterfeits.',
  },
  {
    icon: Fingerprint,
    title: 'Biometric Security',
    description: 'Optional biometric verification adds an extra layer of security to your tickets.',
  },
  {
    icon: Wallet,
    title: 'Self-Custody',
    description: 'You maintain full control of your tickets in your own crypto wallet.',
  },
];

const Features = () => {
  return (
    <section id="features" className="py-24 relative">
      <div className="container mx-auto px-4">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl md:text-5xl font-bold">
            <span className="bg-gradient-primary bg-clip-text text-transparent">
              Privacy Features
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Built on cutting-edge blockchain technology to protect your identity and data
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card 
                key={index}
                className="p-6 bg-gradient-card backdrop-blur-sm border-border hover:border-primary/50 transition-all duration-300 hover:shadow-glow group"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Features;
