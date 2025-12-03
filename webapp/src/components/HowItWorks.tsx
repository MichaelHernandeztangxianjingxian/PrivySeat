import { ArrowRight } from 'lucide-react';

const steps = [
  {
    number: '01',
    title: 'Connect Your Wallet',
    description: 'Link your Web3 wallet to securely manage your tickets on the blockchain.',
  },
  {
    number: '02',
    title: 'Book with FHE Encryption',
    description: 'Your seat number is encrypted using Zama FHE before being stored on-chain. Only you can decrypt it.',
  },
  {
    number: '03',
    title: 'Transfer Privately',
    description: 'Transfer tickets to friends or resell them. The new holder automatically gets decryption access via smart contract.',
  },
  {
    number: '04',
    title: 'Decrypt & Attend',
    description: 'Decrypt your seat number when needed. Present your ticket at the venue with full privacy protection.',
  },
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-24 relative bg-gradient-to-b from-background to-background/50">
      <div className="container mx-auto px-4">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl md:text-5xl font-bold">
            How It <span className="bg-gradient-primary bg-clip-text text-transparent">Works</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            FHE-powered ticketing with private transfers in four simple steps
          </p>
        </div>

        <div className="max-w-5xl mx-auto space-y-8">
          {steps.map((step, index) => (
            <div 
              key={index}
              className="relative flex flex-col md:flex-row items-start gap-6 p-6 rounded-xl bg-gradient-card backdrop-blur-sm border border-border hover:border-primary/50 transition-all duration-300"
            >
              {/* Step Number */}
              <div className="flex-shrink-0">
                <div className="w-16 h-16 rounded-full bg-gradient-primary flex items-center justify-center shadow-glow">
                  <span className="text-2xl font-bold text-primary-foreground">{step.number}</span>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 space-y-2">
                <h3 className="text-2xl font-semibold text-foreground">{step.title}</h3>
                <p className="text-muted-foreground text-lg">{step.description}</p>
              </div>

              {/* Arrow for non-last items */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute -bottom-8 left-8">
                  <ArrowRight className="w-6 h-6 text-primary rotate-90" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
