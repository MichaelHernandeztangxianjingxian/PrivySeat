# PrivySeat 🎭🔒

[![Zama FHE](https://img.shields.io/badge/FHE-Zama-blue)](https://www.zama.ai/)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.24-orange)](https://soliditylang.org/)
[![React](https://img.shields.io/badge/React-18-blue)](https://react.dev/)
[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)

<div align="center">
  <img src="webapp/public/logo.svg" alt="PrivySeat Logo" width="200"/>

  **Privacy-Preserving Ticketing Platform**

  *Powered by Zama FHE Technology*
</div>

---

## 📖 Table of Contents

- [Overview](#-overview)
- [Project Evolution](#-project-evolution)
- [Core Features](#-core-features)
- [Architecture](#-architecture)
- [How It Works](#-how-it-works)
- [Quick Start](#-quick-start)
- [Smart Contract Deep Dive](#-smart-contract-deep-dive)
- [Technology Stack](#-technology-stack)
- [Roadmap](#-roadmap)
- [Security](#-security)
- [Contributing](#-contributing)

---

## 🌟 Overview

**PrivySeat** is a decentralized ticketing platform built on Ethereum that leverages **Fully Homomorphic Encryption (FHE)** to protect user privacy. Unlike traditional ticketing systems where seat numbers, prices, and personal information are exposed on-chain, PrivySeat encrypts all sensitive data while still enabling verification, transfers, and fraud prevention.

### Why PrivySeat?

- 🔐 **Complete Privacy**: Seat numbers, prices, access levels - all encrypted on-chain
- ⚡ **Computation on Encrypted Data**: Validate, transfer, and check tickets without decryption
- 🎫 **Fraud Prevention**: Encrypted transfer limits to prevent scalping
- 🌐 **Decentralized**: No central authority controls your ticket data
- 🛡️ **Zero-Knowledge Proofs**: Verify ticket ownership without revealing details

---

## 📈 Project Evolution

### Phase 1: Initial Development ✅
- Implemented monolithic smart contract with FHE encryption
- Basic ticket issuance and validation
- Frontend integration with Zama FHE SDK

### Phase 2: Modular Architecture ✅
**Problem**: The initial 420-line monolithic contract faced stack-too-deep errors and poor maintainability.

**Solution**: Refactored into 6 modular contracts:
- `TicketTypes.sol` - Shared type definitions
- `TicketAccessControl.sol` - Role-based access control
- `TicketCore.sol` - Core ticket management with FHE
- `TicketValidation.sol` - Event entry validation
- `TicketTransfer.sol` - Secure transfer mechanism
- `PrivySeatHub.sol` - Main orchestrator with circuit breaker

**Benefits**:
- ✅ Resolved compilation issues (viaIR + modular design)
- ✅ Clear separation of concerns
- ✅ Easier testing and auditing
- ✅ Granular access control

### Phase 3: Production Ready 🚧
- Enhanced UI/UX with Linear design system
- Comprehensive error handling
- Gas optimization
- Security audits

---

## ✨ Core Features

### Privacy-Preserving Capabilities

| Feature | Encryption Type | Description |
|---------|----------------|-------------|
| **Seat Number** | `euint32` | Fully encrypted seat location |
| **Seat Tier** | `euint8` | Encrypted tier level (0-4: Standard to Diamond) |
| **Access Level** | `euint8` | Encrypted VIP access permissions (0-5) |
| **Base Price** | `euint64` | Encrypted original ticket price |
| **Final Price** | `euint64` | Encrypted price after adjustments |
| **Expiry Time** | `euint64` | Encrypted ticket expiration timestamp |
| **Benefits Points** | `euint16` | Encrypted loyalty rewards |
| **Transfer Count** | `euint8` | Encrypted anti-scalping counter |

### Ticket Lifecycle Management

```
Issue → Validate → Check-In → Use → [Transfer]* → Revoke
  ↓         ↓          ↓       ↓        ↓          ↓
Active  Validated  CheckedIn Used  Transferred  Revoked
```

### Role-Based Access Control

- 👑 **Owner**: System administrator, can assign roles
- 🎫 **Ticket Manager**: Can issue and revoke tickets
- 🚪 **GateKeeper**: Can validate tickets at venue entrance
- 👤 **Ticket Holder**: Can transfer tickets (if allowed)

---

## 🏗️ Architecture

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     User Interface Layer                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Book    │  │My Tickets│  │ Transfer │  │ Validate │   │
│  │ Ticket   │  │          │  │  Ticket  │  │  Ticket  │   │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘   │
└───────┼─────────────┼─────────────┼─────────────┼──────────┘
        │             │             │             │
        │             │             │             │
┌───────┴─────────────┴─────────────┴─────────────┴──────────┐
│                  Web3 Integration Layer                     │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  wagmi v2 + viem + ethers v6 + RainbowKit v2       │   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Zama FHE SDK (@zama-fhe/relayer-sdk@0.2.0)        │   │
│  │  - Client-side encryption                           │   │
│  │  - WASM-based cryptography                          │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          │ Encrypted Data + Proofs
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                  Smart Contract Layer                       │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              PrivySeatHub.sol (Main)                 │  │
│  │  - Circuit breaker control                           │  │
│  │  - Module activation flags                           │  │
│  │  - Global statistics                                 │  │
│  └───────┬────────────────────────────────────┬─────────┘  │
│          │                                    │             │
│  ┌───────┴──────────┐              ┌─────────┴──────────┐  │
│  │ TicketTransfer   │              │ TicketValidation   │  │
│  │ - transferTicket │              │ - validateTicket   │  │
│  │ - transfer limits│              │ - checkIn          │  │
│  └───────┬──────────┘              │ - markAsUsed       │  │
│          │                         └─────────┬──────────┘  │
│          │                                   │             │
│  ┌───────┴───────────────────────────────────┴──────────┐  │
│  │              TicketCore.sol                          │  │
│  │  - issueTicket (FHE encryption)                      │  │
│  │  - revokeTicket                                      │  │
│  │  - Encrypted state management                        │  │
│  └───────┬──────────────────────────────────────────────┘  │
│          │                                                  │
│  ┌───────┴──────────┐              ┌──────────────────┐   │
│  │TicketAccessCtrl  │              │  TicketTypes.sol │   │
│  │ - Owner          │              │  - Enums         │   │
│  │ - TicketManager  │              │  - Structs       │   │
│  │ - GateKeeper     │              │  - Events        │   │
│  └──────────────────┘              └──────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐  │
│  │  @fhevm/solidity (Zama FHE Library)                 │  │
│  │  - euint8, euint16, euint32, euint64, euint128     │  │
│  │  - FHE.add, FHE.sub, FHE.lt, FHE.select           │  │
│  │  - FHE.allow, FHE.allowThis                        │  │
│  └─────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                          │
                          ↓
┌─────────────────────────────────────────────────────────────┐
│              Ethereum Sepolia Testnet                       │
│              Chain ID: 11155111                             │
└─────────────────────────────────────────────────────────────┘
```

### Contract Architecture

```
TicketTypes (Library)
    │
    ├─→ TicketAccessControl
    │       │
    │       └─→ TicketCore
    │               │
    │               ├─→ TicketValidation
    │               │       │
    │               │       └─→ TicketTransfer
    │               │               │
    │               │               └─→ PrivySeatHub
    │               │                       (Main Entry)
    │               │
    │               └─→ SepoliaConfig (FHE Network Config)
```

---

## ⚙️ How It Works

### 1. Ticket Issuance Flow

```
┌─────────────┐
│   User      │
│  (Manager)  │
└──────┬──────┘
       │ 1. Fill ticket details
       │    (seat, tier, price, etc.)
       ↓
┌──────────────────────────────────────┐
│  Frontend (React + FHE SDK)          │
│                                      │
│  const encrypted = await             │
│    encryptTicketData(                │
│      seatNumber: 100,                │
│      tier: 2,         // Gold        │
│      accessLevel: 3,  // VIP         │
│      basePrice: 0.05 ETH,            │
│      expiry: timestamp,              │
│      benefits: 100                   │
│    )                                 │
└──────┬───────────────────────────────┘
       │ 2. Encrypted handles + proofs
       │
       ↓
┌──────────────────────────────────────┐
│  Smart Contract                      │
│                                      │
│  function issueTicket(               │
│    bytes32 ticketId,                 │
│    address holder,                   │
│    externalEuint32 encryptedSeat,    │
│    bytes seatProof,                  │
│    externalEuint8 encryptedTier,     │
│    bytes tierProof,                  │
│    ... // more encrypted params      │
│    bool isTransferable               │
│  ) {                                 │
│    // Import with proof verification │
│    euint32 seat =                    │
│      FHE.fromExternal(               │
│        encryptedSeat,                │
│        seatProof                     │
│      );                              │
│                                      │
│    // Grant access permissions       │
│    FHE.allowThis(seat);              │
│    FHE.allow(seat, holder);          │
│                                      │
│    // Encrypted computation          │
│    euint64 finalPrice =              │
│      FHE.add(basePrice, adjustment); │
│                                      │
│    // Store encrypted state          │
│    tickets[ticketId] = Ticket({      │
│      seatNumberCipher: seat,         │
│      seatTierCipher: tier,           │
│      ...                             │
│    });                               │
│  }                                   │
└──────┬───────────────────────────────┘
       │ 3. Event emitted (TicketIssued)
       │    Only ticketId revealed
       ↓
┌──────────────────────────────────────┐
│  Blockchain Storage                  │
│  All sensitive data encrypted!       │
└──────────────────────────────────────┘
```

### 2. Ticket Validation Flow

```
┌─────────────┐
│  GateKeeper │
└──────┬──────┘
       │ 1. Scan ticket QR code
       ↓
┌──────────────────────────────────────┐
│  validateTicket(ticketId)            │
│                                      │
│  Checks:                             │
│  ✓ Ticket exists                     │
│  ✓ Status is Active                  │
│  ✓ Not expired                       │
│  ✓ Not previously validated          │
│                                      │
│  Update: Status → Validated          │
└──────┬───────────────────────────────┘
       │
       ↓
┌──────────────────────────────────────┐
│  checkIn(ticketId)                   │
│                                      │
│  Checks:                             │
│  ✓ Status is Validated               │
│  ✓ Caller is GateKeeper              │
│                                      │
│  Update: Status → CheckedIn          │
└──────┬───────────────────────────────┘
       │
       ↓
┌──────────────────────────────────────┐
│  markAsUsed(ticketId)                │
│                                      │
│  Final step after event              │
│  Update: Status → Used               │
└──────────────────────────────────────┘
```

### 3. Ticket Transfer Flow (Anti-Scalping)

```
┌─────────────┐
│   Holder    │
└──────┬──────┘
       │ 1. Request transfer
       ↓
┌──────────────────────────────────────┐
│  Smart Contract Checks:              │
│                                      │
│  ✓ isTransferable == true            │
│  ✓ Current status == Active          │
│  ✓ Encrypted transfer count < limit  │
│  ✓ Caller is current holder          │
│                                      │
│  Encrypted Operations:               │
│  transferCount = FHE.add(count, 1)   │
│  exceeded = FHE.lt(limit, newCount)  │
│  require(!exceeded)                  │
│                                      │
│  State Updates:                      │
│  - holder = newHolder                │
│  - transferCountCipher = newCount    │
│  - Record transfer history           │
└──────┬───────────────────────────────┘
       │ 2. Transfer complete
       ↓
┌──────────────┐
│  New Holder  │
└──────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0
- **Sepolia ETH** - Get from [Sepolia Faucet](https://sepoliafaucet.com/)
- **Wallet** - MetaMask or any Web3 wallet

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/privyseat.git
cd privyseat

# Install contract dependencies
npm install

# Install webapp dependencies
cd webapp
npm install --legacy-peer-deps
```

### Configuration

#### 1. Contract Environment Setup

Create `.env` in project root:

```env
PRIVATE_KEY=your_private_key_here
SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
```

#### 2. Webapp Environment Setup

Create `webapp/.env`:

```env
VITE_CONTRACT_ADDRESS=0x7Bbff19aD4f282ed4EC32cB1bFAA3f954960151B
VITE_SEPOLIA_CHAIN_ID=11155111
VITE_SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
VITE_WALLETCONNECT_PROJECT_ID=your_project_id
```

Get WalletConnect Project ID from [WalletConnect Cloud](https://cloud.walletconnect.com/)

### Compile and Deploy

```bash
# Compile contracts
npx hardhat compile

# Deploy to Sepolia
node scripts/deploy-hub.js

# Copy the deployed contract address to webapp/.env
```

### Run the Application

```bash
# Start development server
cd webapp
npm run dev
```

Visit **http://localhost:8083**

---

## 🔬 Smart Contract Deep Dive

### Core Functions Analysis

#### `issueTicket` - Ticket Creation with FHE

**Function Signature:**
```solidity
function issueTicket(
    bytes32 ticketId,
    address holder,
    externalEuint32 encryptedSeat,
    bytes calldata seatProof,
    externalEuint8 encryptedTier,
    bytes calldata tierProof,
    externalEuint8 encryptedAccess,
    bytes calldata accessProof,
    externalEuint64 encryptedBasePrice,
    bytes calldata priceProof,
    externalEuint64 encryptedExpiry,
    bytes calldata expiryProof,
    externalEuint16 encryptedBenefits,
    bytes calldata benefitsProof,
    bool isTransferable
) external onlyTicketManager returns (bytes32)
```

**What Happens:**

1. **Proof Verification**: Each encrypted parameter comes with a zero-knowledge proof
   ```solidity
   euint32 seat = FHE.fromExternal(encryptedSeat, seatProof);
   ```

2. **Access Control Setup**: Define who can access encrypted data
   ```solidity
   FHE.allowThis(seat);  // Contract can read
   FHE.allow(seat, holder);  // Holder can read
   ```

3. **Encrypted Computation**: Calculate final price with demand adjustment
   ```solidity
   euint64 finalPrice = FHE.add(
       basePrice,
       dynamicPriceAdjustment
   );
   ```

4. **State Storage**: All sensitive data stored encrypted
   ```solidity
   tickets[ticketId] = Ticket({
       seatNumberCipher: seat,
       seatTierCipher: tier,
       accessLevelCipher: access,
       basePriceCipher: basePrice,
       finalPriceCipher: finalPrice,
       expiryTimeCipher: expiry,
       benefitsPointsCipher: benefits,
       // ... other fields
   });
   ```

#### `transferTicket` - Anti-Scalping Transfer

**Key Innovation**: Transfer limit enforcement on encrypted counter

```solidity
function transferTicket(
    bytes32 ticketId,
    address newHolder
) external {
    Ticket storage ticket = tickets[ticketId];
    require(msg.sender == ticket.holder, "Not owner");
    require(ticket.isTransferable, "Not transferable");

    // Encrypted transfer count increment
    euint8 newCount = FHE.add(
        ticket.transferCountCipher,
        FHE.asEuint8(1)
    );

    // Encrypted comparison: newCount > maxTransfers?
    ebool exceeded = FHE.lt(
        policy.maxTransfersCipher,
        newCount
    );

    // Decrypt boolean for require check
    require(!FHE.decrypt(exceeded), "Transfer limit exceeded");

    // Update state
    ticket.transferCountCipher = newCount;
    ticket.holder = newHolder;

    // Grant new holder access to encrypted data
    FHE.allow(ticket.seatNumberCipher, newHolder);
    FHE.allow(ticket.seatTierCipher, newHolder);
    // ... grant access to all encrypted fields
}
```

**Why This Matters:**
- Transfer count remains encrypted on-chain
- No one knows how many times a ticket was transferred
- Limit is enforced without revealing the count
- Prevents scalpers from tracking hot tickets

### Gas Optimization Techniques

1. **Modular Architecture**: Smaller contracts, lower deployment costs
2. **viaIR Compilation**: Optimized IR-based compilation
3. **Batch Operations**: Transfer multiple access permissions in one call
4. **Storage Packing**: Efficient struct layout

---

## 🛠 Technology Stack

### Smart Contracts

| Component | Technology | Version |
|-----------|-----------|---------|
| Language | Solidity | 0.8.24 |
| FHE Library | @fhevm/solidity | ^0.8.0 |
| FHE Oracle | @zama-fhe/oracle-solidity | ^0.2.0 |
| Dev Framework | Hardhat | 3.0.7 |
| Network | Ethereum Sepolia | Chain ID: 11155111 |
| EVM Target | Cancun | Latest opcodes |
| Compiler | solc + viaIR | Optimized IR |

### Frontend/Webapp

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Framework** | React 18 + TypeScript | UI development |
| **Build Tool** | Vite 5.4 | Fast development |
| **FHE SDK** | @zama-fhe/relayer-sdk@0.2.0 | Client-side encryption |
| **Web3** | wagmi v2 + viem | Contract interaction |
| **Wallet** | RainbowKit v2 | Wallet connection |
| **Ethers** | ethers v6 | Ethereum utilities |
| **UI Components** | shadcn/ui + Radix UI | Accessible components |
| **Styling** | Tailwind CSS | Utility-first styling |
| **Routing** | React Router v6 | SPA navigation |
| **Forms** | React Hook Form | Form management |
| **Date** | date-fns | Date formatting |

### Development Tools

- **Testing**: Hardhat Test (Mocha + Chai)
- **Linting**: ESLint + Prettier
- **Type Safety**: TypeScript 5.x
- **Version Control**: Git
- **Package Manager**: npm

---

## 🗺️ Roadmap

### ✅ Phase 1: Foundation (Completed)
- [x] FHE-encrypted ticket issuance
- [x] Role-based access control
- [x] Basic validation and transfer
- [x] Modular contract architecture
- [x] React frontend with FHE SDK integration
- [x] Sepolia testnet deployment

### 🚧 Phase 2: Enhanced Features (In Progress)
- [ ] Multi-event support (concerts, sports, theaters)
- [ ] Dynamic pricing based on encrypted demand
- [ ] Ticket bundling (group tickets)
- [ ] QR code generation for physical entry
- [ ] Mobile responsive design improvements
- [ ] Ticket marketplace (secondary sales)

### 🔮 Phase 3: Advanced Privacy (Planned)
- [ ] Anonymous ticket purchases (zk-SNARKs)
- [ ] Private refunds with encrypted balance tracking
- [ ] Encrypted ticket recommendation engine
- [ ] Venue seating chart with privacy zones
- [ ] Integration with decentralized identity (DIDs)

### 🌐 Phase 4: Ecosystem Expansion (Future)
- [ ] Multi-chain deployment (Polygon, Arbitrum)
- [ ] DAO governance for platform decisions
- [ ] NFT ticket collectibles (encrypted metadata)
- [ ] API for third-party integrations
- [ ] Mobile app (iOS/Android)
- [ ] Mainnet deployment with security audit

### 🔐 Phase 5: Enterprise Adoption (Vision)
- [ ] White-label solution for event organizers
- [ ] SaaS platform with subscription model
- [ ] Compliance tools for regulated events
- [ ] Analytics dashboard (privacy-preserving)
- [ ] Integration with ticketing giants

---

## 🔒 Security

### Encryption Guarantees

✅ **What is Encrypted:**
- Seat numbers and locations
- Ticket prices (base and final)
- Access levels and VIP status
- Expiry timestamps
- Loyalty benefits points
- Transfer counts (anti-scalping)

✅ **What is Public:**
- Ticket existence (ticketId hash)
- Current holder address
- Ticket status (Active, Validated, Used, etc.)
- Issuance timestamp
- Whether ticket is transferable

### Access Control Matrix

| Role | Issue | Validate | Check-In | Mark Used | Transfer | Revoke | Assign Roles |
|------|-------|----------|----------|-----------|----------|--------|--------------|
| **Owner** | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| **TicketManager** | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| **GateKeeper** | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Holder** | ❌ | ❌ | ❌ | ❌ | ✅* | ❌ | ❌ |

*If `isTransferable == true`

### Security Features

- 🛡️ **Reentrancy Protection**: All state changes before external calls
- 🔐 **Proof Verification**: ZK proofs validate encrypted inputs
- 🚫 **Replay Attack Prevention**: Unique ticketId + nonce
- ⚠️ **Circuit Breaker**: Emergency pause mechanism
- 📊 **Event Logging**: Transparent audit trail
- 🔍 **Input Validation**: Comprehensive require statements

### Known Limitations

⚠️ **Current Development Stage Warnings:**

1. **Testnet Only**: Not audited for mainnet deployment
2. **Gas Costs**: FHE operations are computationally expensive
3. **Decryption**: Some operations require trusted decryption service
4. **Browser Compatibility**: WASM support required for FHE SDK
5. **Key Management**: User wallet security is critical

### Security Audit Status

🔴 **Not Yet Audited** - This project has not undergone professional security audit.

**Do NOT use in production with real funds.**

For production deployment:
1. Complete comprehensive unit tests
2. Perform integration testing
3. Conduct professional security audit
4. Implement bug bounty program
5. Gradual mainnet rollout with limits

---

## 🤝 Contributing

We welcome contributions from the community!

### How to Contribute

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Development Guidelines

- Write comprehensive tests for new features
- Follow Solidity and TypeScript style guides
- Update documentation for API changes
- Ensure all tests pass before submitting PR
- Add comments for complex FHE operations

### Areas We Need Help

- 🧪 Test coverage improvements
- 📱 Mobile UI/UX enhancements
- 🌍 Internationalization (i18n)
- 📚 Documentation and tutorials
- 🔒 Security reviews
- ⚡ Gas optimization

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](./LICENSE) file for details.

---

## 🙏 Acknowledgments

- **[Zama](https://www.zama.ai/)** - For pioneering FHE technology and providing developer tools
- **[Ethereum Foundation](https://ethereum.org/)** - For the decentralized platform
- **[Hardhat](https://hardhat.org/)** - For the excellent development framework
- **[shadcn/ui](https://ui.shadcn.com/)** - For beautiful, accessible UI components
- **[Viem](https://viem.sh/)** - For modern Ethereum tooling

---

## 📞 Contact & Resources

- **GitHub Issues**: [Report bugs or request features](https://github.com/your-repo/issues)
- **Discussions**: [Join community discussions](https://github.com/your-repo/discussions)
- **Zama Docs**: [Learn about FHE](https://docs.zama.ai/)
- **Deployed Contract**: `0x7Bbff19aD4f282ed4EC32cB1bFAA3f954960151B` (Sepolia)

---

<div align="center">

**Built with ❤️ using Zama FHE Technology**

🚧 **Status**: Active Development | 🌐 **Network**: Sepolia Testnet | 🔒 **Privacy**: Fully Encrypted

[Report Bug](https://github.com/your-repo/issues) · [Request Feature](https://github.com/your-repo/issues) · [Documentation](https://docs.zama.ai/)

</div>
