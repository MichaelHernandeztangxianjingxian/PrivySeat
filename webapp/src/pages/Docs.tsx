import { Shield, Github, Users, Code, BookOpen } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

const Docs = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 pt-24 pb-16">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 backdrop-blur-sm mb-6">
            <BookOpen className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">Documentation</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            About <span className="bg-gradient-primary bg-clip-text text-transparent">PrivySeat</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Privacy-preserving ticketing platform built with Zama FHE technology
          </p>
        </div>

        {/* Project Overview */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Project Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground leading-relaxed">
              PrivySeat is a groundbreaking decentralized ticketing platform that leverages <strong>Fully Homomorphic Encryption (FHE)</strong>
              to protect user privacy. Unlike traditional ticketing systems where seat numbers, prices, and personal information are exposed
              on the blockchain, PrivySeat encrypts all sensitive data while still enabling verification, transfers, and fraud prevention.
            </p>

            <div className="grid md:grid-cols-2 gap-4 mt-6">
              <div className="p-4 bg-primary/5 rounded-lg border border-primary/10">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" />
                  Complete Privacy
                </h3>
                <p className="text-sm text-muted-foreground">
                  All sensitive data including seat numbers, prices, and access levels are fully encrypted on-chain using Zama FHE technology.
                </p>
              </div>

              <div className="p-4 bg-primary/5 rounded-lg border border-primary/10">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Code className="w-4 h-4 text-primary" />
                  Computation on Encrypted Data
                </h3>
                <p className="text-sm text-muted-foreground">
                  Validate, transfer, and check tickets without ever decrypting sensitive information.
                </p>
              </div>

              <div className="p-4 bg-primary/5 rounded-lg border border-primary/10">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" />
                  Anti-Scalping Protection
                </h3>
                <p className="text-sm text-muted-foreground">
                  Encrypted transfer limits prevent ticket scalping while keeping transfer counts private.
                </p>
              </div>

              <div className="p-4 bg-primary/5 rounded-lg border border-primary/10">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" />
                  Decentralized Control
                </h3>
                <p className="text-sm text-muted-foreground">
                  No central authority controls your ticket data - you own and control your privacy.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Separator className="my-8" />

        {/* Team Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-6 flex items-center gap-2">
            <Users className="w-7 h-7 text-primary" />
            Our Team
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            {/* William Hood */}
            <Card>
              <CardHeader>
                <CardTitle>William Hood</CardTitle>
                <CardDescription>Lead Developer & Blockchain Architect</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  William is the technical lead behind PrivySeat's smart contract architecture and FHE integration.
                  With deep expertise in Solidity development and cryptographic protocols, he designed the modular
                  contract system that enables privacy-preserving ticket management on the blockchain.
                </p>

                <div className="space-y-2">
                  <h4 className="font-semibold text-sm">Key Contributions:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                    <li>Architected the 6-module smart contract system</li>
                    <li>Integrated Zama FHE library for encrypted on-chain data</li>
                    <li>Implemented anti-scalping mechanisms</li>
                    <li>Optimized gas costs through viaIR compilation</li>
                  </ul>
                </div>

                <a
                  href="https://github.com/MichaelHernandeztangxianjingxian"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                >
                  <Github className="w-4 h-4" />
                  @MichaelHernandeztangxianjingxian
                </a>
              </CardContent>
            </Card>

            {/* Laura */}
            <Card>
              <CardHeader>
                <CardTitle>Laura</CardTitle>
                <CardDescription>Full-Stack Developer & UI/UX Designer</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Laura leads the development of PrivySeat's user-facing webapp, creating an intuitive and beautiful
                  interface that makes privacy-preserving technology accessible to everyone. She specializes in React
                  development and Web3 integration.
                </p>

                <div className="space-y-2">
                  <h4 className="font-semibold text-sm">Key Contributions:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                    <li>Built the complete React webapp with TypeScript</li>
                    <li>Integrated Zama FHE SDK for client-side encryption</li>
                    <li>Designed Linear-inspired UI with Ant Design</li>
                    <li>Implemented Web3 wallet integration with RainbowKit</li>
                  </ul>
                </div>

                <a
                  href="https://github.com/audienell6SaraNguyen"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                >
                  <Github className="w-4 h-4" />
                  @audienell6SaraNguyen
                </a>
              </CardContent>
            </Card>
          </div>
        </div>

        <Separator className="my-8" />

        {/* Technology Stack */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Code className="w-5 h-5" />
              Technology Stack
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-3">Smart Contracts</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Solidity 0.8.24</li>
                  <li>• Zama FHE (@fhevm/solidity)</li>
                  <li>• Hardhat 3.0.7</li>
                  <li>• Ethereum Sepolia Testnet</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Frontend/Webapp</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• React 18 + TypeScript</li>
                  <li>• Zama FHE SDK (@zama-fhe/relayer-sdk)</li>
                  <li>• wagmi v2 + RainbowKit</li>
                  <li>• Tailwind CSS + shadcn/ui</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <Separator className="my-8" />

        {/* Links */}
        <div className="text-center space-y-4">
          <h3 className="text-xl font-semibold">Learn More</h3>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="https://github.com/MichaelHernandeztangxianjingxian/PrivySeat"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors"
            >
              <Github className="w-5 h-5" />
              <span>View on GitHub</span>
            </a>

            <a
              href="https://docs.zama.ai/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors"
            >
              <BookOpen className="w-5 h-5" />
              <span>Zama FHE Documentation</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Docs;
