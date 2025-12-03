import { Shield, Lock, Eye, CheckCircle, Send, Wallet } from 'lucide-react';
import { Card } from '@/components/ui/card';

const features = [
  {
    icon: Shield,
    title: 'FHE Encryption',
    description: 'Your seat information is encrypted using Fully Homomorphic Encryption, remaining private on-chain.',
  },
  {
    icon: Lock,
    title: 'Zama Protocol',
    description: 'Built on Zama fhEVM, enabling confidential smart contracts with military-grade encryption.',
  },
  {
    icon: Send,
    title: 'Private Transfers',
    description: 'Transfer tickets to others while keeping seat data encrypted. New holders automatically gain decryption access.',
  },
  {
    icon: CheckCircle,
    title: 'Verifiable Authenticity',
    description: 'Blockchain verification ensures your ticket is genuine, eliminating counterfeits.',
  },
  {
    icon: Eye,
    title: 'Selective Disclosure',
    description: 'Only reveal your seat number when needed. Your private data stays encrypted until you choose to decrypt.',
  },
  {
    icon: Wallet,
    title: 'Self-Custody',
    description: 'You maintain full control of your tickets in your own crypto wallet with complete ownership.',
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
            Powered by Zama's Fully Homomorphic Encryption for true on-chain privacy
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
