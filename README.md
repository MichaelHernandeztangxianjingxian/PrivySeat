# PrivySeat - Privacy-Preserving Ticketing Platform

[![Zama fhEVM](https://img.shields.io/badge/fhEVM-0.9.1-blue)](https://docs.zama.ai/fhevm)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.24-orange)](https://soliditylang.org/)
[![React](https://img.shields.io/badge/React-18.3-blue)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.4-purple)](https://vitejs.dev/)
[![wagmi](https://img.shields.io/badge/wagmi-2.18-green)](https://wagmi.sh/)
[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)

<div align="center">

**Fully Homomorphic Encryption Powered Ticket System**

*Book, Transfer, and Decrypt Your Tickets with Complete Privacy*

[Live Demo](https://privyseat.vercel.app) | [Zama Documentation](https://docs.zama.ai/) | [Contract on Sepolia](https://sepolia.etherscan.io/address/0x8e27D9f087F00F08F71efe29dB4e1F3DD99A6976)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [Smart Contract Deep Dive](#smart-contract-deep-dive)
- [Ticket Transfer Mechanism](#ticket-transfer-mechanism)
- [FHE Permission Model](#fhe-permission-model)
- [Technology Stack](#technology-stack)
- [Quick Start](#quick-start)
- [API Reference](#api-reference)
- [Security Considerations](#security-considerations)
- [Roadmap](#roadmap)

---

## Overview

**PrivySeat** is a privacy-preserving ticketing platform built on Ethereum Sepolia that leverages Zama's **Fully Homomorphic Encryption (fhEVM 0.9.1)** to protect sensitive seat information. Unlike traditional ticketing systems where seat assignments are publicly visible on-chain, PrivySeat encrypts seat numbers using FHE, ensuring only authorized parties can decrypt and view the actual seat data.

### The Privacy Problem in Blockchain Ticketing

Traditional blockchain ticketing exposes:
- Seat assignments (revealing VIP locations, accessibility needs)
- Purchasing patterns (privacy violation)
- Secondary market pricing strategies

### The PrivySeat Solution

```
┌─────────────────────────────────────────────────────────────────────┐
│                    Traditional Ticketing                              │
│   Seat #42 → Stored as "42" → Anyone can see it on blockchain        │
└─────────────────────────────────────────────────────────────────────┘
                                 ↓
┌─────────────────────────────────────────────────────────────────────┐
│                    PrivySeat with FHE                                 │
│   Seat #42 → Encrypted with FHE → Only holder can decrypt            │
│             → Transfer → New holder gets decryption access           │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Key Features

### 1. FHE-Encrypted Seat Numbers
Your seat information is encrypted using Fully Homomorphic Encryption before being stored on-chain. The encrypted data (`euint32`) cannot be decrypted by:
- Blockchain explorers
- Other users
- Event organizers (unless explicitly authorized)

### 2. Privacy-Preserving Transfers
Transfer tickets to other users while maintaining encryption:
- Original encryption remains intact
- New holder automatically receives decryption permission via `FHE.allow()`
- No re-encryption needed during transfer

### 3. Selective Disclosure
Only decrypt your seat number when necessary:
- Venue entry: decrypt and show to gate staff
- Normal use: seat stays encrypted
- Your choice, your privacy

### 4. On-Chain Verification
While seats are private, ticket authenticity is publicly verifiable:
- Ticket existence: verifiable
- Holder address: verifiable
- Expiry status: verifiable
- Seat number: **encrypted**

---

## System Architecture

### High-Level Architecture

```
┌────────────────────────────────────────────────────────────────────────────┐
│                              Frontend (React + Vite)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │
│  │  Book Page   │  │  My Tickets  │  │   Transfer   │  │   Decrypt    │   │
│  │              │  │              │  │    Page      │  │    Seat      │   │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘   │
└─────────┼──────────────────┼──────────────────┼──────────────────┼─────────┘
          │                  │                  │                  │
          ▼                  ▼                  ▼                  ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                        Zama FHE Client SDK                                  │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  encryptSeatNumber() → { handle: bytes32, proof: bytes }            │   │
│  │  decryptSeatNumber() → plaintext number                              │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────────┘
          │                  │                  │                  │
          ▼                  ▼                  ▼                  ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                       wagmi v2 + viem (Web3 Layer)                          │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  useWriteContract() / useReadContract() / useWaitForTransaction()   │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────────┘
          │                  │                  │                  │
          ▼                  ▼                  ▼                  ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                    Ethereum Sepolia (Chain ID: 11155111)                    │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    PrivyTicket.sol (180 lines)                       │   │
│  │                                                                       │   │
│  │   issueTicket()      - Create ticket with encrypted seat             │   │
│  │   transferTicket()   - Transfer with FHE permission grant            │   │
│  │   revokeTicket()     - Deactivate ticket                             │   │
│  │   getSeatNumber()    - Get encrypted seat (authorized only)          │   │
│  │   getTicketInfo()    - Get public ticket metadata                    │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                        │
│                                    ▼                                        │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                      Zama FHE Coprocessor                            │   │
│  │   • FHE.fromExternal() - Import encrypted data with proof           │   │
│  │   • FHE.allow()        - Grant decryption permission                │   │
│  │   • FHE.allowThis()    - Grant contract access                      │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────────┘
```

### Contract Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                      PrivyTicket.sol                                 │
├─────────────────────────────────────────────────────────────────────┤
│  Inheritance:                                                        │
│  └── ZamaEthereumConfig (fhEVM 0.9.1 configuration)                 │
├─────────────────────────────────────────────────────────────────────┤
│  Storage:                                                            │
│  ├── tickets: mapping(bytes32 => Ticket)                            │
│  ├── userTickets: mapping(address => bytes32[])                     │
│  └── totalTickets: uint256                                          │
├─────────────────────────────────────────────────────────────────────┤
│  Ticket Struct:                                                      │
│  ├── ticketId: bytes32          (unique identifier)                 │
│  ├── holder: address            (current owner)                     │
│  ├── seatNumber: euint32        (FHE ENCRYPTED)                     │
│  ├── tier: uint8                (0-4: Standard to Diamond)          │
│  ├── expiry: uint64             (Unix timestamp)                    │
│  ├── isActive: bool             (active/revoked)                    │
│  ├── isTransferable: bool       (can be transferred)                │
│  └── issuedAt: uint256          (creation timestamp)                │
├─────────────────────────────────────────────────────────────────────┤
│  External Functions:                                                 │
│  ├── issueTicket()              Write - Create new ticket           │
│  ├── transferTicket()           Write - Transfer to new holder      │
│  ├── revokeTicket()             Write - Deactivate ticket           │
│  ├── getUserTickets()           View  - Get user's ticket IDs       │
│  ├── getTicketInfo()            View  - Get public metadata         │
│  └── getSeatNumber()            View  - Get encrypted seat          │
├─────────────────────────────────────────────────────────────────────┤
│  Internal Functions:                                                 │
│  └── _removeTicketFromUser()    Remove ticket from user's list      │
├─────────────────────────────────────────────────────────────────────┤
│  Events:                                                             │
│  ├── TicketIssued(ticketId, holder, timestamp)                      │
│  ├── TicketTransferred(ticketId, from, to, timestamp)               │
│  └── TicketRevoked(ticketId, timestamp)                             │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Smart Contract Deep Dive

### Data Privacy Model

| Field | Type | Visibility | Description |
|-------|------|------------|-------------|
| `seatNumber` | `euint32` | **ENCRYPTED** | FHE-encrypted seat assignment |
| `ticketId` | `bytes32` | Public | Unique identifier |
| `holder` | `address` | Public | Current owner |
| `tier` | `uint8` | Public | Tier level (0-4) |
| `expiry` | `uint64` | Public | Expiration timestamp |
| `isActive` | `bool` | Public | Active status |
| `isTransferable` | `bool` | Public | Can be transferred |
| `issuedAt` | `uint256` | Public | Creation time |

### Ticket Lifecycle

```
                    ┌─────────────┐
                    │   CREATE    │
                    │  issueTicket│
                    └──────┬──────┘
                           │
                           ▼
                    ┌─────────────┐
         ┌─────────│   ACTIVE    │─────────┐
         │         │   Ticket    │         │
         │         └──────┬──────┘         │
         │                │                │
         ▼                ▼                ▼
  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
  │  TRANSFER   │  │   DECRYPT   │  │   REVOKE    │
  │transferTicket│  │getSeatNumber│  │revokeTicket │
  └──────┬──────┘  └─────────────┘  └──────┬──────┘
         │                                  │
         ▼                                  ▼
  ┌─────────────┐                   ┌─────────────┐
  │ NEW HOLDER  │                   │  INACTIVE   │
  │   ACTIVE    │                   │   Ticket    │
  └─────────────┘                   └─────────────┘
```

---

## Ticket Transfer Mechanism

### How Transfers Work with FHE

The transfer mechanism is the core innovation of PrivySeat. When a ticket is transferred, the encrypted seat data doesn't need to be re-encrypted - instead, the new holder is granted decryption permission via the FHE Access Control List (ACL).

```solidity
function transferTicket(bytes32 ticketId, address newHolder) external {
    Ticket storage ticket = tickets[ticketId];

    // Validation
    require(ticket.holder == msg.sender, "Not ticket owner");
    require(ticket.isActive, "Ticket not active");
    require(ticket.isTransferable, "Ticket not transferable");

    address oldHolder = ticket.holder;

    // Update holder
    ticket.holder = newHolder;

    // CRITICAL: Grant decryption permission to new holder
    // This is the magic - no re-encryption needed!
    FHE.allow(ticket.seatNumber, newHolder);

    // Update tracking
    _removeTicketFromUser(oldHolder, ticketId);
    userTickets[newHolder].push(ticketId);

    emit TicketTransferred(ticketId, oldHolder, newHolder, block.timestamp);
}
```

### Transfer Flow Diagram

```
┌──────────────────────────────────────────────────────────────────────────┐
│                          TICKET TRANSFER FLOW                             │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  STEP 1: Original Holder Initiates Transfer                             │
│  ┌─────────────────┐                                                     │
│  │   Alice (0xA)   │ ──── transferTicket(ticketId, 0xB) ────────────►   │
│  │   Holder        │                                                     │
│  └─────────────────┘                                                     │
│                                                                          │
│  STEP 2: Contract Validates & Updates                                   │
│  ┌─────────────────────────────────────────────────────────────┐        │
│  │  PrivyTicket Contract                                        │        │
│  │  ├── Verify msg.sender == holder ✓                          │        │
│  │  ├── Verify isActive == true ✓                              │        │
│  │  ├── Verify isTransferable == true ✓                        │        │
│  │  ├── Update holder: 0xA → 0xB                               │        │
│  │  ├── FHE.allow(seatNumber, 0xB) ← Grant decrypt access      │        │
│  │  ├── Remove from userTickets[0xA]                           │        │
│  │  └── Add to userTickets[0xB]                                │        │
│  └─────────────────────────────────────────────────────────────┘        │
│                                                                          │
│  STEP 3: New Holder Can Now Decrypt                                     │
│  ┌─────────────────┐                    ┌─────────────────┐             │
│  │   Bob (0xB)     │                    │   Encrypted     │             │
│  │   New Holder    │ ◄── can decrypt ── │   Seat #42     │             │
│  └─────────────────┘                    └─────────────────┘             │
│                                                                          │
│  PERMISSION STATE:                                                       │
│  ┌─────────────────────────────────────────────────────────────┐        │
│  │  Address    │  Can Decrypt?  │  Notes                       │        │
│  ├─────────────────────────────────────────────────────────────┤        │
│  │  0xA (Alice)│     YES        │  Original permission remains │        │
│  │  0xB (Bob)  │     YES        │  Newly granted via transfer  │        │
│  │  Contract   │     YES        │  allowThis() from issuance   │        │
│  │  Others     │     NO         │  No permission               │        │
│  └─────────────────────────────────────────────────────────────┘        │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
```

### Important: FHE ACL Limitation

> **Note**: In the current Zama fhEVM, FHE permissions are **permanent and non-revocable**. This means:
> - The original holder (Alice) retains decryption access even after transfer
> - This is a known limitation of the current FHE ACL system
> - Future Zama releases may include revocable permissions

---

## FHE Permission Model

### Permission Types

```
┌────────────────────────────────────────────────────────────────────────┐
│                        FHE PERMISSION TYPES                             │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  1. FHE.allowThis(ciphertext)                                         │
│     └── Grants the contract itself permission to use the ciphertext   │
│     └── Called during issueTicket() for contract operations           │
│                                                                        │
│  2. FHE.allow(ciphertext, address)                                    │
│     └── Grants a specific address permission to decrypt               │
│     └── Called during issueTicket() for holder                        │
│     └── Called during transferTicket() for new holder                 │
│                                                                        │
│  3. FHE.isSenderAllowed(ciphertext)                                   │
│     └── Checks if msg.sender has permission                           │
│     └── Used in getSeatNumber() access control                        │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

### Permission Flow

```
┌──────────────────────────────────────────────────────────────────────┐
│                     PERMISSION FLOW DIAGRAM                           │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   ISSUANCE                                                           │
│   ─────────                                                          │
│   User encrypts seat number client-side                              │
│        │                                                             │
│        ▼                                                             │
│   ┌─────────────────────────────────────────────┐                   │
│   │  FHE.fromExternal(encryptedSeat, proof)     │                   │
│   │  ├── Verifies ZK proof                       │                   │
│   │  └── Returns euint32 ciphertext              │                   │
│   └─────────────────────────────────────────────┘                   │
│        │                                                             │
│        ▼                                                             │
│   ┌─────────────────────────────────────────────┐                   │
│   │  FHE.allowThis(seatNumber)                   │                   │
│   │  └── Contract can use ciphertext             │                   │
│   └─────────────────────────────────────────────┘                   │
│        │                                                             │
│        ▼                                                             │
│   ┌─────────────────────────────────────────────┐                   │
│   │  FHE.allow(seatNumber, holder)               │                   │
│   │  └── Holder can decrypt                      │                   │
│   └─────────────────────────────────────────────┘                   │
│                                                                      │
│   TRANSFER                                                           │
│   ────────                                                           │
│   Existing holder transfers to new address                           │
│        │                                                             │
│        ▼                                                             │
│   ┌─────────────────────────────────────────────┐                   │
│   │  FHE.allow(seatNumber, newHolder)            │                   │
│   │  └── New holder can now decrypt              │                   │
│   └─────────────────────────────────────────────┘                   │
│                                                                      │
│   DECRYPTION                                                         │
│   ──────────                                                         │
│   Authorized user requests seat number                               │
│        │                                                             │
│        ▼                                                             │
│   ┌─────────────────────────────────────────────┐                   │
│   │  getSeatNumber(ticketId)                     │                   │
│   │  ├── Check: holder == msg.sender OR         │                   │
│   │  │          FHE.isSenderAllowed()            │                   │
│   │  └── Returns euint32 for client decryption  │                   │
│   └─────────────────────────────────────────────┘                   │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

---

## Technology Stack

### Smart Contract Layer

| Component | Version | Purpose |
|-----------|---------|---------|
| Solidity | 0.8.24 | Smart contract language |
| @fhevm/solidity | 0.9.1 | Zama FHE library |
| Hardhat | 2.26.3 | Development framework |
| @fhevm/hardhat-plugin | 0.3.0-1 | FHE Hardhat integration |
| ethers | 6.13.4 | Ethereum interactions |

### Frontend Layer

| Component | Version | Purpose |
|-----------|---------|---------|
| React | 18.3.1 | UI framework |
| Vite | 5.4.19 | Build tool |
| TypeScript | 5.8.3 | Type safety |
| wagmi | 2.18.1 | React hooks for Ethereum |
| viem | 2.38.3 | TypeScript Ethereum library |
| @rainbow-me/rainbowkit | 2.2.9 | Wallet connection |
| @tanstack/react-query | 5.90.5 | Data fetching |
| tailwindcss | 3.4.17 | Styling |
| sonner | 1.7.4 | Toast notifications |
| lucide-react | 0.462.0 | Icons |

### Deployment

| Service | Purpose |
|---------|---------|
| Ethereum Sepolia | Testnet (Chain ID: 11155111) |
| Vercel | Frontend hosting |
| Contract Address | `0x8e27D9f087F00F08F71efe29dB4e1F3DD99A6976` |

---

## Quick Start

### Prerequisites

- Node.js >= 18.0.0
- Sepolia ETH ([Faucet](https://sepoliafaucet.com/))
- MetaMask or compatible Web3 wallet

### Installation

```bash
# Clone repository
git clone https://github.com/your-username/PrivySeat.git
cd PrivySeat

# Install contract dependencies
npm install

# Install webapp dependencies
cd webapp && npm install
```

### Configuration

**Root `.env`**:
```env
PRIVATE_KEY=your_private_key_here
SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
```

**Webapp `.env`**:
```env
VITE_CONTRACT_ADDRESS=0x8e27D9f087F00F08F71efe29dB4e1F3DD99A6976
VITE_SEPOLIA_CHAIN_ID=11155111
VITE_SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
```

### Compile & Deploy

```bash
# Compile contracts
npx hardhat compile

# Deploy to Sepolia
SEPOLIA_RPC_URL="https://ethereum-sepolia-rpc.publicnode.com" \
npx hardhat run scripts/deploy.js --network sepolia

# Start frontend
cd webapp && npm run dev
```

Visit: **http://localhost:5173**

---

## API Reference

### issueTicket

Create a new ticket with encrypted seat number.

```solidity
function issueTicket(
    bytes32 ticketId,        // Unique ticket ID
    address holder,          // Ticket holder address
    externalEuint32 encryptedSeat,  // Encrypted seat (from client)
    bytes calldata seatProof,       // ZK proof
    uint8 tier,              // Tier level (0-4)
    uint64 expiry            // Unix timestamp expiry
) external
```

**Emits**: `TicketIssued(bytes32 indexed ticketId, address indexed holder, uint256 timestamp)`

### transferTicket

Transfer ticket to a new holder with automatic FHE permission grant.

```solidity
function transferTicket(
    bytes32 ticketId,        // Ticket to transfer
    address newHolder        // New holder address
) external
```

**Requirements**:
- Caller must be current holder
- Ticket must be active
- Ticket must be transferable
- Cannot transfer to self

**Emits**: `TicketTransferred(bytes32 indexed ticketId, address indexed from, address indexed to, uint256 timestamp)`

### revokeTicket

Deactivate a ticket (cannot be undone).

```solidity
function revokeTicket(bytes32 ticketId) external
```

**Emits**: `TicketRevoked(bytes32 indexed ticketId, uint256 timestamp)`

### getUserTickets

Get all ticket IDs owned by a user.

```solidity
function getUserTickets(address user)
    external view
    returns (bytes32[] memory)
```

### getTicketInfo

Get public ticket metadata.

```solidity
function getTicketInfo(bytes32 ticketId)
    external view
    returns (
        address holder,
        uint8 tier,
        uint64 expiry,
        bool isActive,
        bool isTransferable,
        uint256 issuedAt
    )
```

### getSeatNumber

Get encrypted seat number (authorized callers only).

```solidity
function getSeatNumber(bytes32 ticketId)
    external view
    returns (euint32)
```

**Requirements**:
- Caller must be holder OR have FHE permission

---

## Security Considerations

### What's Protected

| Data | Protection |
|------|------------|
| Seat Number | FHE encrypted (`euint32`) |
| Holder Identity | Public (by design for verification) |
| Transfer History | Public (on-chain events) |
| Ticket Metadata | Public (tier, expiry, status) |

### Access Control Matrix

| Action | Anyone | Holder | Contract |
|--------|--------|--------|----------|
| Issue Ticket | | | |
| Transfer Ticket | | Only Own | |
| Revoke Ticket | | Only Own | |
| View Public Info | | | |
| Decrypt Seat | | | |

### Known Limitations

1. **Non-Revocable Permissions**: FHE ACL permissions are permanent. Previous holders retain decryption access.

2. **Gas Costs**: FHE operations are more expensive than plain Solidity. Expect higher gas fees.

3. **Browser Requirements**: FHE client SDK requires WASM support in the browser.

4. **Development Stage**: This is a demonstration project. Not audited for production use.

---

## Roadmap

### v0.1 - Current Release
- [x] Basic ticket issuance with FHE encryption
- [x] Ticket transfer with permission management
- [x] Ticket revocation
- [x] React frontend with wagmi v2
- [x] Sepolia deployment

### v0.5 - Enhanced Privacy
- [ ] Encrypted pricing (`euint64`)
- [ ] Encrypted tier levels (`euint8`)
- [ ] Batch ticket operations
- [ ] QR code generation for venue entry

### v1.0 - Production Ready
- [ ] Security audit
- [ ] Role-based access control
- [ ] Event management system
- [ ] Admin dashboard
- [ ] Mainnet deployment

---

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see [LICENSE](./LICENSE)

## Acknowledgments

- [Zama](https://www.zama.ai/) - FHE technology and fhEVM
- [Ethereum](https://ethereum.org/) - Blockchain platform
- [wagmi](https://wagmi.sh/) - React hooks for Ethereum

---

<div align="center">

**Built with Zama FHE Technology**

[Live Demo](https://privyseat.vercel.app) | [Documentation](https://docs.zama.ai/)

Contract: `0x8e27D9f087F00F08F71efe29dB4e1F3DD99A6976` (Sepolia)

</div>
