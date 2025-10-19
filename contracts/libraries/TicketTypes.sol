// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {
    euint8,
    euint16,
    euint32,
    euint64,
    euint128
} from "@fhevm/solidity/lib/FHE.sol";

/**
 * @title TicketTypes
 * @notice Shared type definitions for the PrivySeat ticket system
 * @dev Contains enums, structs, and events used across all modules
 */
library TicketTypes {
    // ========== Enums ==========

    enum TicketStatus {
        Draft,              // 0: Initial state
        Issued,             // 1: Issued to holder
        Validated,          // 2: Validated for entry
        CheckedIn,          // 3: Holder checked in
        Used,               // 4: Ticket used
        Transferred,        // 5: Transferred
        Revoked,            // 6: Revoked
        Expired             // 7: Expired
    }

    enum SeatTier {
        Standard,           // 0
        Premium,            // 1
        VIP,                // 2
        SVIP,               // 3
        Platinum            // 4
    }

    // ========== Structs ==========

    struct Ticket {
        bytes32 ticketId;
        address holder;
        address originalIssuer;
        euint32 seatNumberCipher;               // Encrypted seat number
        euint8 seatTierCipher;                  // Encrypted tier (0-4)
        euint8 accessLevelCipher;               // Encrypted access level
        euint64 basePriceCipher;                // Encrypted base price
        euint64 finalPriceCipher;               // Encrypted final price
        euint64 expiryTimeCipher;               // Encrypted expiry
        euint16 benefitPointsCipher;            // Encrypted benefits
        euint8 transferCountCipher;             // Encrypted transfer count
        TicketStatus status;
        uint256 issuedAt;
        uint256 validatedAt;
        uint256 checkedInAt;
        uint256 usedAt;
        bool isActive;
        bool isTransferable;
    }

    struct EventPolicy {
        uint32 minSeatNumber;
        uint8 minAccessLevel;
        uint64 minValidityPeriod;
        uint64 expiryBuffer;
        uint32 basePricePerTier;
        uint32 demandMultiplierBps;
        uint32 royaltyRateBps;
        uint8 maxTransfers;
    }

    // ========== Events ==========

    event TicketIssued(
        bytes32 indexed ticketId,
        address indexed holder,
        uint256 timestamp
    );

    event TicketStatusChanged(
        bytes32 indexed ticketId,
        TicketStatus oldStatus,
        TicketStatus newStatus,
        uint256 timestamp
    );

    event TicketTransferred(
        bytes32 indexed ticketId,
        address indexed from,
        address indexed to,
        uint256 timestamp
    );

    event RoleGranted(address indexed account, string role);
    event RoleRevoked(address indexed account, string role);
}