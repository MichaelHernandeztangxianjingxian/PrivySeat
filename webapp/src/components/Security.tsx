import { Shield, Lock, Server, Eye } from 'lucide-react';

const securityFeatures = [
  {
    icon: Shield,
    stat: '256-bit',
    label: 'Encryption',
  },
  {
    icon: Lock,
    stat: 'Zero-Knowledge',
    label: 'Proofs',
  },
  {
    icon: Server,
    stat: 'Decentralized',
    label: 'Storage',
  },
  {
    icon: Eye,
    stat: 'Private',
    label: 'Transactions',
  },
];

const Security = () => {
  return (
    <section id="security" className="py-24 relative">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl md:text-5xl font-bold">
              <span className="bg-gradient-primary bg-clip-text text-transparent">
                Military-Grade Security
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Your privacy is protected by the most advanced blockchain security protocols
            </p>
          </div>

          {/* Security Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
            {securityFeatures.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div 
                  key={index}
                  className="p-6 rounded-xl bg-gradient-card backdrop-blur-sm border border-border text-center space-y-3 hover:border-primary/50 transition-all duration-300 hover:shadow-glow"
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-2xl font-bold text-foreground">{feature.stat}</div>
                    <div className="text-sm text-muted-foreground">{feature.label}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Security Description */}
          <div className="p-8 rounded-2xl bg-gradient-card backdrop-blur-sm border border-border space-y-6">
            <h3 className="text-2xl font-semibold text-foreground">
              Why Your Privacy Matters
            </h3>
            <div className="space-y-4 text-muted-foreground">
              <p>
                Traditional ticketing platforms store your personal information in centralized databases, 
                making them vulnerable to data breaches and unauthorized access. Your attendance history, 
                preferences, and identity are exposed.
              </p>
              <p>
                With PrivyTicket's blockchain-based approach, your data is encrypted and distributed across 
                a decentralized network. Zero-knowledge proofs allow you to verify ticket ownership without 
                revealing any personal information. You maintain complete control over your data.
              </p>
              <p className="text-foreground font-medium">
                Your identity is yours. Let's keep it that way.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Security;
