// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, externalEuint32} from "@fhevm/solidity/lib/FHE.sol";
import {SepoliaConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title PrivyTicket - Privacy-Preserving Ticket System
/// @notice Simple ticket booking with encrypted seat numbers
contract PrivyTicket is SepoliaConfig {

    // Ticket structure
    struct Ticket {
        bytes32 ticketId;
        address holder;
        euint32 seatNumber;      // Encrypted seat number
        uint8 tier;              // Public tier (0-4)
        uint64 expiry;           // Public expiry timestamp
        bool isActive;
        uint256 issuedAt;
    }

    // Storage
    mapping(bytes32 => Ticket) public tickets;
    mapping(address => bytes32[]) public userTickets;
    uint256 public totalTickets;

    // Events
    event TicketIssued(bytes32 indexed ticketId, address indexed holder, uint256 timestamp);
    event TicketRevoked(bytes32 indexed ticketId, uint256 timestamp);

    /// @notice Issue a new ticket with encrypted seat number
    /// @param ticketId Unique ticket identifier
    /// @param holder Ticket holder address
    /// @param encryptedSeat Encrypted seat number
    /// @param seatProof Proof for encrypted seat
    /// @param tier Public tier level (0-4)
    /// @param expiry Public expiry timestamp
    function issueTicket(
        bytes32 ticketId,
        address holder,
        externalEuint32 encryptedSeat,
        bytes calldata seatProof,
        uint8 tier,
        uint64 expiry
    ) external {
        require(tickets[ticketId].issuedAt == 0, "Ticket already exists");
        require(holder != address(0), "Invalid holder");
        require(tier <= 4, "Invalid tier");

        // Import encrypted seat number with proof verification
        euint32 seatNumber = FHE.fromExternal(encryptedSeat, seatProof);

        // Grant permissions
        FHE.allowThis(seatNumber);
        FHE.allow(seatNumber, holder);

        // Create ticket
        tickets[ticketId] = Ticket({
            ticketId: ticketId,
            holder: holder,
            seatNumber: seatNumber,
            tier: tier,
            expiry: expiry,
            isActive: true,
            issuedAt: block.timestamp
        });

        // Track user tickets
        userTickets[holder].push(ticketId);
        totalTickets++;

        emit TicketIssued(ticketId, holder, block.timestamp);
    }

    /// @notice Revoke a ticket
    /// @param ticketId Ticket to revoke
    function revokeTicket(bytes32 ticketId) external {
        Ticket storage ticket = tickets[ticketId];
        require(ticket.issuedAt > 0, "Ticket not found");
        require(ticket.holder == msg.sender, "Not ticket owner");
        require(ticket.isActive, "Ticket not active");

        ticket.isActive = false;

        emit TicketRevoked(ticketId, block.timestamp);
    }

    /// @notice Get user's tickets
    /// @param user User address
    /// @return Array of ticket IDs
    function getUserTickets(address user) external view returns (bytes32[] memory) {
        return userTickets[user];
    }

    /// @notice Get ticket info
    /// @param ticketId Ticket ID
    /// @return holder Ticket holder
    /// @return tier Tier level
    /// @return expiry Expiry timestamp
    /// @return isActive Active status
    /// @return issuedAt Issued timestamp
    function getTicketInfo(bytes32 ticketId) external view returns (
        address holder,
        uint8 tier,
        uint64 expiry,
        bool isActive,
        uint256 issuedAt
    ) {
        Ticket storage ticket = tickets[ticketId];
        return (
            ticket.holder,
            ticket.tier,
            ticket.expiry,
            ticket.isActive,
            ticket.issuedAt
        );
    }

    /// @notice Get encrypted seat number (only accessible by ticket holder)
    /// @param ticketId Ticket ID
    /// @return Encrypted seat number
    function getSeatNumber(bytes32 ticketId) external view returns (euint32) {
        Ticket storage ticket = tickets[ticketId];
        require(ticket.issuedAt > 0, "Ticket not found");
        require(
            ticket.holder == msg.sender || FHE.isSenderAllowed(ticket.seatNumber),
            "No access to seat number"
        );
        return ticket.seatNumber;
    }
}
