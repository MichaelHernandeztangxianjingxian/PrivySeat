# PrivySeat 🎭🔒

[![Zama FHE](https://img.shields.io/badge/FHE-Zama-blue)](https://www.zama.ai/)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.24-orange)](https://soliditylang.org/)
[![React](https://img.shields.io/badge/React-18-blue)](https://react.dev/)
[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)

<div align="center">

**Privacy-Preserving Ticketing Platform**

*Powered by Zama FHE Technology*

[Live Demo](https://privyseat.vercel.app) | [Documentation](https://docs.zama.ai/) | [Report Bug](https://github.com/your-repo/issues)

</div>

---

## 📖 Table of Contents

- [Overview](#-overview)
- [Project Evolution](#-project-evolution)
- [Core Features](#-core-features)
- [Architecture](#-architecture)
- [How It Works](#-how-it-works)
- [Quick Start](#-quick-start)
- [Smart Contract API](#-smart-contract-api)
- [Technology Stack](#-technology-stack)
- [Security](#-security)

---

## 🌟 Overview

**PrivySeat** is a simplified, privacy-preserving ticketing platform built on Ethereum that leverages **Fully Homomorphic Encryption (FHE)** to protect seat number privacy. With just **132 lines of Solidity code**, it demonstrates how FHE can be integrated into real-world applications without complexity.

### Why PrivySeat?

- 🔐 **Encrypted Seat Numbers**: Seat assignments remain private on-chain
- ⚡ **Simple Architecture**: Single contract, easy to understand and audit
- 🎫 **Essential Features**: Issue, revoke, and view tickets
- 🌐 **Decentralized**: No central authority controls your data
- 🚀 **Gas Efficient**: Minimal contract size = lower deployment costs

### What Makes It Different?

Unlike traditional ticketing systems where all information is public, PrivySeat encrypts seat numbers using Zama's FHE technology. This means:
- **Theater operators** can't see which specific seat you booked
- **Blockchain explorers** can't reveal seat locations
- **Third parties** can't analyze seating patterns
- **Only ticket holders** can decrypt their own seat assignments

---

## 📈 Project Evolution

### Phase 1: Complex Modular System
- Initial implementation: 420-line monolithic contract
- Refactored to 6 separate contracts with complex role system
- Full validation pipeline: Validate → CheckIn → MarkUsed
- Transfer mechanism with anti-scalping features

### Phase 2: Simplification & Optimization ✅

**Problem**: Over-engineered architecture led to:
- High gas costs (6 contract deployments)
- Complex role management (Owner, TicketManager, GateKeeper)
- Difficult to understand and maintain
- **But kept FHE encryption intact!**

**Solution**: Streamlined to single contract
- **PrivyTicket.sol** (132 lines) - All essential features
- Removed complex role system
- Removed multi-step validation
- Removed transfer mechanisms
- **Retained FHE seat encryption** (the core innovation)

**Results**:
- ✅ 68% code reduction (420 → 132 lines)
- ✅ 83% fewer contracts (6 → 1)
- ✅ Simpler deployment
- ✅ Lower gas costs
- ✅ **Same privacy guarantees**

---

## ✨ Core Features

### Privacy Model

| Field | Type | Visibility |
|-------|------|-----------|
| **Seat Number** | `euint32` | 🔒 **ENCRYPTED** |
| **Tier Level** | `uint8` | 🌐 Public (0-4) |
| **Expiry Time** | `uint64` | 🌐 Public |
| **Holder** | `address` | 🌐 Public |
| **Status** | `bool` | 🌐 Public |

### Supported Operations

```
Issue Ticket → View Ticket → Revoke Ticket
     ↓              ↓              ↓
  Encrypt         Decrypt        Deactivate
  Seat #          (holder only)   (owner only)
```

---

## 🏗️ Architecture

### System Diagram

```
┌────────────────────────────────────────────────────────┐
│                 React Frontend (Vite)                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐             │
│  │  Book    │  │My Tickets│  │  Revoke  │             │
│  │ Ticket   │  │   View   │  │  Ticket  │             │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘             │
└───────┼─────────────┼─────────────┼───────────────────┘
        │             │             │
        │    Zama FHE SDK (Client-side Encryption)
        │      wagmi v2 + viem (Web3)
        │             │             │
┌───────┴─────────────┴─────────────┴───────────────────┐
│           PrivyTicket.sol (132 lines)                  │
│                                                         │
│  Core Functions:                                       │
│  • issueTicket()      - Create with encrypted seat     │
│  • getUserTickets()   - Get ticket IDs                 │
│  • getTicketInfo()    - Get public data                │
│  • getSeatNumber()    - Get encrypted seat (holder)    │
│  • revokeTicket()     - Deactivate ticket              │
│                                                         │
│  FHE Integration:                                      │
│  • FHE.fromExternal() - Import encrypted data          │
│  • FHE.allow()        - Grant access permissions       │
│  • FHE.allowThis()    - Contract access                │
└─────────────────────────────────────────────────────────┘
                          │
                          ↓
┌─────────────────────────────────────────────────────────┐
│         Ethereum Sepolia Testnet (Chain: 11155111)     │
│         Contract: 0x702b1FC1EFbb72343D91B96fED930Eb0... │
└─────────────────────────────────────────────────────────┘
```

---

## ⚙️ How It Works

### 1. Ticket Issuance

```javascript
// Frontend: Encrypt seat number
import { encryptSeat } from '@/utils/fhe';

const { handle, proof } = await encryptSeat(42);
// handle: encrypted ciphertext
// proof: zero-knowledge proof

// Call smart contract
await contract.issueTicket(
  ticketId,
  holderAddress,
  handle,      // encrypted seat
  proof,       // ZK proof
  2,           // tier: Gold
  expiry       // timestamp
);
```

```solidity
// Smart Contract: Verify and store
function issueTicket(...) external {
    // 1. Verify proof and import encrypted data
    euint32 seatNumber = FHE.fromExternal(encryptedSeat, seatProof);

    // 2. Grant access permissions
    FHE.allowThis(seatNumber);     // Contract can use it
    FHE.allow(seatNumber, holder);  // Holder can decrypt it

    // 3. Store ticket
    tickets[ticketId] = Ticket({
        seatNumber: seatNumber,  // 🔒 ENCRYPTED
        tier: tier,              // 🌐 PUBLIC
        expiry: expiry,          // 🌐 PUBLIC
        isActive: true,
        ...
    });
}
```

### 2. Viewing Tickets

**Public Information** (Anyone):
```solidity
getTicketInfo(ticketId)
  → (holder, tier, expiry, isActive, issuedAt)
```

**Encrypted Seat** (Holder Only):
```solidity
getSeatNumber(ticketId)
  → euint32  // Can decrypt client-side
```

### 3. Access Control

| Actor | Issue Ticket | View Public Info | Decrypt Seat | Revoke |
|-------|-------------|------------------|--------------|--------|
| Anyone | ✅ | ✅ | ❌ | ❌ |
| Ticket Holder | ✅ | ✅ | ✅ | ✅ (own only) |

---

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18.0.0
- Sepolia ETH ([Get from faucet](https://sepoliafaucet.com/))
- MetaMask or Web3 wallet

### Installation

```bash
# Clone repository
git clone https://github.com/your-username/privyseat.git
cd ClandestineTicket-Gate

# Install dependencies
npm install
cd webapp && npm install --legacy-peer-deps
```

### Configuration

**Project Root** (`.env`):
```env
PRIVATE_KEY=your_private_key
SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
```

**Webapp** (`webapp/.env`):
```env
VITE_CONTRACT_ADDRESS=0x702b1FC1EFbb72343D91B96fED930Eb0e7b1c573
VITE_SEPOLIA_CHAIN_ID=11155111
VITE_SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
VITE_WALLETCONNECT_PROJECT_ID=your_wc_project_id
```

### Deploy & Run

```bash
# Compile
npx hardhat compile

# Deploy
npx hardhat run scripts/deploy.js --network sepolia

# Start webapp
cd webapp && npm run dev
```

Visit: **http://localhost:8083**

---

## 🔬 Smart Contract API

### Data Structure

```solidity
struct Ticket {
    bytes32 ticketId;      // Unique ID
    address holder;        // Owner address
    euint32 seatNumber;    // 🔒 ENCRYPTED
    uint8 tier;            // 🌐 0-4 (Standard/Silver/Gold/Platinum/Diamond)
    uint64 expiry;         // 🌐 Unix timestamp
    bool isActive;         // 🌐 true/false
    uint256 issuedAt;      // 🌐 Block timestamp
}
```

### Functions

#### `issueTicket()`

Create a new ticket with encrypted seat.

```solidity
function issueTicket(
    bytes32 ticketId,
    address holder,
    externalEuint32 encryptedSeat,
    bytes calldata seatProof,
    uint8 tier,        // 0-4
    uint64 expiry      // Unix timestamp
) external
```

**Emits**: `TicketIssued(bytes32 indexed ticketId, address indexed holder, uint256 timestamp)`

#### `getUserTickets()`

Get all ticket IDs owned by a user.

```solidity
function getUserTickets(address user)
    external view
    returns (bytes32[] memory)
```

#### `getTicketInfo()`

Get public ticket information.

```solidity
function getTicketInfo(bytes32 ticketId)
    external view
    returns (
        address holder,
        uint8 tier,
        uint64 expiry,
        bool isActive,
        uint256 issuedAt
    )
```

#### `getSeatNumber()`

Get encrypted seat (holder only).

```solidity
function getSeatNumber(bytes32 ticketId)
    external view
    returns (euint32)
```

#### `revokeTicket()`

Deactivate a ticket.

```solidity
function revokeTicket(bytes32 ticketId) external
```

**Emits**: `TicketRevoked(bytes32 indexed ticketId, uint256 timestamp)`

---

## 🛠 Technology Stack

### Smart Contract

- **Solidity** 0.8.24
- **FHE Library** @fhevm/solidity ^0.8.0
- **Network** Ethereum Sepolia (11155111)
- **Framework** Hardhat

### Frontend

- **React** 18 + TypeScript
- **Build** Vite 5.4
- **FHE SDK** @zama-fhe/relayer-sdk 0.2.0
- **Web3** wagmi v2 + viem
- **Wallet** RainbowKit v2
- **UI** shadcn/ui + Tailwind CSS
- **Routing** React Router v6

---

## 🗺️ Roadmap

> **Current Status**: This is a **simplified demo** showcasing FHE integration. The production version will be a comprehensive, enterprise-grade privacy-preserving ticketing system.

### ✅ Phase 1: Simplified Demo (Current - v0.1)

**Goal**: Prove FHE viability with minimal complexity

- [x] Single contract architecture (132 lines)
- [x] Core FHE encryption for seat numbers
- [x] Basic ticket issuance and revocation
- [x] React webapp with Zama FHE SDK
- [x] Sepolia testnet deployment
- [x] Performance optimization (dynamic FHE loading)

**Status**: ✅ **Completed - Live at [privyseat.vercel.app](https://privyseat.vercel.app)**

---

### 🚧 Phase 2: Enhanced Privacy Features (v0.5)

**Goal**: Expand FHE encryption to all sensitive data

- [ ] **Encrypted Pricing**: Hide ticket prices using `euint64`
- [ ] **Encrypted Tiers**: Encrypt VIP/tier levels (`euint8`)
- [ ] **Encrypted Expiry**: Hide ticket expiration times
- [ ] **Encrypted Access Levels**: Private venue access permissions
- [ ] **Encrypted Benefits Points**: Loyalty rewards privacy
- [ ] **Multi-Field FHE Operations**: Compute on encrypted data

**Expected Delivery**: Q2 2025

---

### 🔐 Phase 3: Advanced Ticketing System (v1.0)

**Goal**: Build production-ready enterprise ticketing platform

#### Smart Contract Enhancements
- [ ] **Role-Based Access Control**: Owner, Manager, GateKeeper roles
- [ ] **Ticket Validation Pipeline**: Multi-step check-in flow
  - Validate → CheckIn → MarkUsed → Complete
- [ ] **Anti-Scalping Transfer System**:
  - Encrypted transfer counters
  - FHE-based limit enforcement
  - Transfer history tracking
- [ ] **Event Management**: Multi-event support with isolation
- [ ] **Dynamic Pricing**: Encrypted demand-based pricing
- [ ] **Refund Mechanism**: Private refund processing
- [ ] **Circuit Breaker**: Emergency pause functionality

#### Frontend Features
- [ ] **QR Code Generation**: Physical venue entry codes
- [ ] **Mobile App**: iOS/Android native apps
- [ ] **Ticket Marketplace**: Secondary market with privacy
- [ ] **Batch Operations**: Bulk ticket issuance
- [ ] **Admin Dashboard**: Event organizer control panel
- [ ] **Analytics**: Privacy-preserving usage statistics

#### Privacy Enhancements
- [ ] **Zero-Knowledge Proofs**: Anonymous ticket purchases
- [ ] **Private Payments**: Encrypted transaction amounts
- [ ] **Anonymous Transfers**: ZK-based ownership changes
- [ ] **Selective Disclosure**: Reveal only necessary data

**Expected Delivery**: Q4 2025

---

### 🌐 Phase 4: Enterprise & Ecosystem (v2.0)

**Goal**: Scale to production with enterprise features

#### Multi-Chain Deployment
- [ ] Ethereum Mainnet (audited)
- [ ] Polygon zkEVM
- [ ] Arbitrum
- [ ] Optimism
- [ ] Cross-chain ticket transfers

#### Enterprise Features
- [ ] **White-Label Solution**: Customizable for event organizers
- [ ] **SaaS Platform**: Subscription-based ticketing service
- [ ] **API Gateway**: RESTful API for integrations
- [ ] **Compliance Tools**: KYC/AML for regulated events
- [ ] **Bulk Discounts**: Enterprise pricing tiers
- [ ] **Custom Branding**: Venue-specific theming

#### Integration Ecosystem
- [ ] **Ticketmaster/StubHub API**: Legacy system bridges
- [ ] **Calendar Integration**: Google Calendar, Outlook
- [ ] **Payment Gateways**: Credit cards, crypto, USDC
- [ ] **Identity Providers**: OAuth, DIDs, ENS
- [ ] **NFT Marketplaces**: OpenSea, Blur integration

#### Advanced Privacy
- [ ] **Encrypted Recommendations**: Private ML-based suggestions
- [ ] **Anonymous Analytics**: Aggregate insights without user tracking
- [ ] **Privacy-Preserving Auctions**: Sealed-bid ticket auctions
- [ ] **Decentralized Identity**: Self-sovereign ticket ownership

**Expected Delivery**: 2026

---

### 🚀 Phase 5: Market Leader (v3.0+)

**Goal**: Become the standard for privacy-preserving ticketing

#### Global Scale
- [ ] **100+ Venues**: Major theaters, stadiums, concert halls
- [ ] **1M+ Tickets/Month**: High-throughput processing
- [ ] **Multi-Language**: i18n for global markets
- [ ] **Regulatory Compliance**: GDPR, CCPA, regional laws

#### Innovation
- [ ] **DAO Governance**: Community-driven platform decisions
- [ ] **Loyalty NFTs**: Encrypted collectible tickets
- [ ] **Dynamic Seating**: Real-time encrypted seat reallocation
- [ ] **Predictive Pricing**: AI-powered encrypted pricing models
- [ ] **Social Features**: Private friend groups, encrypted messaging

#### Business Model
- [ ] **Revenue Sharing**: Smart contract-based splits
- [ ] **Staking Rewards**: Token incentives for platform users
- [ ] **Partnership Program**: Venue/organizer onboarding
- [ ] **Developer Ecosystem**: Third-party app marketplace

**Expected Delivery**: 2027+

---

### 📊 Roadmap Summary

| Phase | Version | Timeline | Complexity | FHE Fields |
|-------|---------|----------|------------|-----------|
| **Demo** | v0.1 | ✅ Now | Simple (132 lines) | 1 (seat) |
| **Enhanced** | v0.5 | Q2 2025 | Medium (300 lines) | 6 fields |
| **Production** | v1.0 | Q4 2025 | Advanced (1000+ lines) | 8+ fields |
| **Enterprise** | v2.0 | 2026 | Complex (Multi-contract) | Full encryption |
| **Market Leader** | v3.0 | 2027+ | Ecosystem | AI + FHE |

---

## 🔒 Security

### What's Encrypted (Current Demo)

✅ **Seat Numbers** (euint32) - Fully encrypted on-chain

### What's Public

🌐 Ticket ID, Holder Address, Tier, Expiry, Status, Issue Time

### Future Encryption (v0.5+)

🔐 Prices, Tiers, Expiry, Access Levels, Benefits, Transfer Counts

### Access Control

**FHE Permissions**:
```solidity
FHE.allowThis(seatNumber);     // Contract access
FHE.allow(seatNumber, holder);  // Holder can decrypt
```

**Who Can Decrypt Seats?**
- ✅ Ticket holder (client-side decryption)
- ✅ Smart contract (for operations)
- ❌ Everyone else

### Security Features

- 🛡️ **Proof Verification**: ZK proofs validate all encrypted inputs
- 🔐 **Access Control**: FHE permissions prevent unauthorized decryption
- 📊 **Event Logging**: Transparent audit trail
- 🔍 **Input Validation**: Require checks on all parameters

### Limitations

⚠️ **Development Stage - DO NOT use in production**

- Not security audited
- Higher gas costs than plain Solidity
- Requires WASM-enabled browser
- Testnet only
- **This is a demo** - production version will have comprehensive security

---

## 📄 License

MIT License - see [LICENSE](./LICENSE)

---

## 🙏 Acknowledgments

- [Zama](https://www.zama.ai/) - FHE technology
- [Ethereum](https://ethereum.org/) - Blockchain platform
- [Hardhat](https://hardhat.org/) - Development framework
- [shadcn/ui](https://ui.shadcn.com/) - UI components

---

## 📞 Resources

- **Live Demo**: [https://privyseat.vercel.app](https://privyseat.vercel.app)
- **Zama Docs**: [docs.zama.ai](https://docs.zama.ai/)
- **Contract**: `0x702b1FC1EFbb72343D91B96fED930Eb0e7b1c573` (Sepolia)

---

<div align="center">

**Built with ❤️ using Zama FHE**

🔒 **132 lines** | 🌐 **Sepolia** | 🚧 **Active Development**

</div>
