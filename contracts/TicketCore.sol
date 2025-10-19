// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {SepoliaConfig} from "@fhevm/solidity/config/ZamaConfig.sol";
import {
    FHE,
    euint8,
    euint16,
    euint32,
    euint64,
    euint128,
    externalEuint8,
    externalEuint16,
    externalEuint32,
    externalEuint64
} from "@fhevm/solidity/lib/FHE.sol";
import {TicketTypes} from "./libraries/TicketTypes.sol";
import {TicketAccessControl} from "./TicketAccessControl.sol";

/**
 * @title TicketCore
 * @notice Core ticket management functionality with FHE encryption
 * @dev Handles ticket issuance, revocation, policy configuration, and queries
 */
abstract contract TicketCore is SepoliaConfig, TicketAccessControl {
    using TicketTypes for *;

    // ========== State Variables ==========

    // Storage
    mapping(bytes32 => TicketTypes.Ticket) public tickets;
    mapping(address => bytes32[]) public holderTickets;

    TicketTypes.EventPolicy public policy;
    uint256 public ticketCount;
    uint256 public validatedCount;
    uint256 public usedCount;

    euint128 public totalRevenueCipher;
    euint64 public activeTicketsCipher;

    // ========== Constructor ==========

    constructor() {
        // Initialize default policy
        policy = TicketTypes.EventPolicy({
            minSeatNumber: 100,
            minAccessLevel: 1,
            minValidityPeriod: 7 days,
            expiryBuffer: 1 days,
            basePricePerTier: 10000000, // 0.00001 ether in wei
            demandMultiplierBps: 150,
            royaltyRateBps: 500,
            maxTransfers: 3
        });

        // Initialize encrypted counters
        totalRevenueCipher = FHE.asEuint128(0);
        activeTicketsCipher = FHE.asEuint64(0);

        // Grant contract access to its own encrypted state
        FHE.allowThis(totalRevenueCipher);
        FHE.allowThis(activeTicketsCipher);
    }

    // ========== Internal Functions ==========

    /**
     * @notice Internal function to create and store a ticket
     * @dev Handles all FHE operations and access control
     */
    function _createTicket(
        bytes32 ticketId,
        address holder,
        address issuer,
        euint32 seat,
        euint8 tier,
        euint8 access,
        euint64 basePrice,
        euint64 expiry,
        euint16 benefits,
        bool isTransferable
    ) internal returns (euint64) {
        // Grant contract access to encrypted values
        FHE.allowThis(seat);
        FHE.allowThis(tier);
        FHE.allowThis(access);
        FHE.allowThis(basePrice);
        FHE.allowThis(expiry);
        FHE.allowThis(benefits);

        // Grant holder access to their ticket data
        FHE.allow(seat, holder);
        FHE.allow(tier, holder);
        FHE.allow(access, holder);
        FHE.allow(basePrice, holder);
        FHE.allow(expiry, holder);
        FHE.allow(benefits, holder);

        // Calculate final price with tier and demand adjustments
        euint64 tierPrice = FHE.mul(
            FHE.asEuint64(tier),
            FHE.asEuint64(policy.basePricePerTier)
        );
        euint64 demandAdjustment = FHE.div(
            FHE.mul(tierPrice, FHE.asEuint64(policy.demandMultiplierBps)),
            uint64(10000)
        );
        euint64 finalPrice = FHE.add(basePrice, demandAdjustment);

        // Grant access to final price
        FHE.allowThis(finalPrice);
        FHE.allow(finalPrice, holder);

        // Initialize transfer count
        euint8 transferCount = FHE.asEuint8(0);
        FHE.allowThis(transferCount);
        FHE.allow(transferCount, holder);

        // Create and store ticket
        TicketTypes.Ticket storage ticket = tickets[ticketId];
        ticket.ticketId = ticketId;
        ticket.holder = holder;
        ticket.originalIssuer = issuer;
        ticket.seatNumberCipher = seat;
        ticket.seatTierCipher = tier;
        ticket.accessLevelCipher = access;
        ticket.basePriceCipher = basePrice;
        ticket.finalPriceCipher = finalPrice;
        ticket.expiryTimeCipher = expiry;
        ticket.benefitPointsCipher = benefits;
        ticket.transferCountCipher = transferCount;
        ticket.status = TicketTypes.TicketStatus.Issued;
        ticket.issuedAt = block.timestamp;
        ticket.isActive = true;
        ticket.isTransferable = isTransferable;

        // Add to holder's ticket list
        holderTickets[holder].push(ticketId);

        // Update global statistics
        ticketCount++;
        activeTicketsCipher = FHE.add(activeTicketsCipher, FHE.asEuint64(1));
        totalRevenueCipher = FHE.add(totalRevenueCipher, FHE.asEuint128(finalPrice));

        return finalPrice;
    }

    // ========== Core Functions ==========

    /**
     * @notice Issue new ticket with encrypted details
     * @dev Only ticket managers can issue tickets
     */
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
    ) external virtual onlyTicketManager returns (bytes32) {
        require(tickets[ticketId].issuedAt == 0, "Ticket exists");
        require(holder != address(0), "Invalid holder");

        // Convert external encrypted inputs to internal format with proof verification
        euint32 seat = FHE.fromExternal(encryptedSeat, seatProof);
        euint8 tier = FHE.fromExternal(encryptedTier, tierProof);
        euint8 access = FHE.fromExternal(encryptedAccess, accessProof);
        euint64 basePrice = FHE.fromExternal(encryptedBasePrice, priceProof);
        euint64 expiry = FHE.fromExternal(encryptedExpiry, expiryProof);
        euint16 benefits = FHE.fromExternal(encryptedBenefits, benefitsProof);

        // Create the ticket
        _createTicket(
            ticketId,
            holder,
            msg.sender,
            seat,
            tier,
            access,
            basePrice,
            expiry,
            benefits,
            isTransferable
        );

        // Emit events
        emit TicketTypes.TicketIssued(ticketId, holder, block.timestamp);
        emit TicketTypes.TicketStatusChanged(
            ticketId,
            TicketTypes.TicketStatus.Draft,
            TicketTypes.TicketStatus.Issued,
            block.timestamp
        );

        return ticketId;
    }

    /**
     * @notice Revoke a ticket
     * @dev Only ticket managers can revoke tickets
     */
    function revokeTicket(bytes32 ticketId) external onlyTicketManager {
        TicketTypes.Ticket storage ticket = tickets[ticketId];
        require(ticket.issuedAt > 0, "Ticket not found");
        require(ticket.isActive, "Ticket not active");

        TicketTypes.TicketStatus oldStatus = ticket.status;
        ticket.status = TicketTypes.TicketStatus.Revoked;
        ticket.isActive = false;

        // Update active ticket count
        activeTicketsCipher = FHE.sub(activeTicketsCipher, FHE.asEuint64(1));

        emit TicketTypes.TicketStatusChanged(
            ticketId,
            oldStatus,
            TicketTypes.TicketStatus.Revoked,
            block.timestamp
        );
    }

    /**
     * @notice Update event policy configuration
     * @dev Only owner can update policy
     */
    function updatePolicy(TicketTypes.EventPolicy calldata newPolicy) external onlyOwner {
        require(newPolicy.minSeatNumber > 0, "Invalid seat number");
        require(newPolicy.minAccessLevel > 0, "Invalid access level");
        require(newPolicy.minValidityPeriod > 0, "Invalid validity period");
        require(newPolicy.basePricePerTier > 0, "Invalid base price");
        require(newPolicy.demandMultiplierBps <= 10000, "Invalid demand multiplier");
        require(newPolicy.royaltyRateBps <= 10000, "Invalid royalty rate");

        policy = newPolicy;
    }

    // ========== Query Functions ==========

    /**
     * @notice Get ticket information
     * @param ticketId Unique ticket identifier
     * @return holder Current ticket holder
     * @return status Current ticket status
     * @return issuedAt Timestamp when ticket was issued
     * @return validatedAt Timestamp when ticket was validated
     * @return checkedInAt Timestamp when holder checked in
     * @return usedAt Timestamp when ticket was used
     * @return isActive Whether ticket is active
     * @return isTransferable Whether ticket can be transferred
     */
    function getTicketInfo(bytes32 ticketId) external view returns (
        address holder,
        TicketTypes.TicketStatus status,
        uint256 issuedAt,
        uint256 validatedAt,
        uint256 checkedInAt,
        uint256 usedAt,
        bool isActive,
        bool isTransferable
    ) {
        TicketTypes.Ticket storage ticket = tickets[ticketId];
        return (
            ticket.holder,
            ticket.status,
            ticket.issuedAt,
            ticket.validatedAt,
            ticket.checkedInAt,
            ticket.usedAt,
            ticket.isActive,
            ticket.isTransferable
        );
    }

    /**
     * @notice Get all tickets held by an address
     * @param holder Address to query
     * @return ticketIds Array of ticket IDs
     */
    function getHolderTickets(address holder) external view returns (bytes32[] memory) {
        return holderTickets[holder];
    }

    /**
     * @notice Get event statistics
     * @return totalTickets Total number of tickets issued
     * @return validated Number of validated tickets
     * @return used Number of used tickets
     */
    function getEventStats() external view returns (
        uint256 totalTickets,
        uint256 validated,
        uint256 used
    ) {
        return (ticketCount, validatedCount, usedCount);
    }

    /**
     * @notice Check if a ticket exists
     * @param ticketId Ticket identifier
     * @return exists True if ticket exists
     */
    function ticketExists(bytes32 ticketId) external view returns (bool) {
        return tickets[ticketId].issuedAt > 0;
    }
}