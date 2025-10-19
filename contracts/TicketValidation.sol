// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint64} from "@fhevm/solidity/lib/FHE.sol";
import {TicketTypes} from "./libraries/TicketTypes.sol";
import {TicketCore} from "./TicketCore.sol";

/**
 * @title TicketValidation
 * @notice Handles ticket validation, check-in, and usage confirmation
 * @dev Gate keepers use this module to manage event entry
 */
abstract contract TicketValidation is TicketCore {
    using TicketTypes for *;

    // ========== Validation Events ==========

    event TicketValidated(
        bytes32 indexed ticketId,
        address indexed validator,
        uint256 timestamp
    );

    event TicketCheckedIn(
        bytes32 indexed ticketId,
        address indexed gateKeeper,
        uint256 timestamp
    );

    event TicketUsed(
        bytes32 indexed ticketId,
        uint256 timestamp
    );

    // ========== Validation Functions ==========

    /**
     * @notice Validate ticket for entry
     * @dev Checks ticket status and marks as validated
     * @param ticketId Unique ticket identifier
     */
    function validateTicket(bytes32 ticketId) external virtual onlyGateKeeper {
        TicketTypes.Ticket storage ticket = tickets[ticketId];

        // Validation checks
        require(ticket.issuedAt > 0, "Ticket not found");
        require(ticket.isActive, "Ticket not active");
        require(
            ticket.status == TicketTypes.TicketStatus.Issued ||
            ticket.status == TicketTypes.TicketStatus.Transferred,
            "Invalid status for validation"
        );

        // Update ticket status
        TicketTypes.TicketStatus oldStatus = ticket.status;
        ticket.status = TicketTypes.TicketStatus.Validated;
        ticket.validatedAt = block.timestamp;

        // Update statistics
        validatedCount++;

        // Emit events
        emit TicketTypes.TicketStatusChanged(
            ticketId,
            oldStatus,
            TicketTypes.TicketStatus.Validated,
            block.timestamp
        );
        emit TicketValidated(ticketId, msg.sender, block.timestamp);
    }

    /**
     * @notice Batch validate multiple tickets
     * @dev Efficient validation for multiple tickets at once
     * @param ticketIds Array of ticket identifiers
     */
    function batchValidateTickets(bytes32[] calldata ticketIds) external onlyGateKeeper {
        uint256 length = ticketIds.length;
        require(length > 0, "Empty array");
        require(length <= 100, "Too many tickets"); // Prevent gas limit issues

        for (uint256 i = 0; i < length; i++) {
            bytes32 ticketId = ticketIds[i];
            TicketTypes.Ticket storage ticket = tickets[ticketId];

            // Skip if ticket doesn't meet validation criteria
            if (
                ticket.issuedAt == 0 ||
                !ticket.isActive ||
                (ticket.status != TicketTypes.TicketStatus.Issued &&
                 ticket.status != TicketTypes.TicketStatus.Transferred)
            ) {
                continue;
            }

            // Update ticket status
            TicketTypes.TicketStatus oldStatus = ticket.status;
            ticket.status = TicketTypes.TicketStatus.Validated;
            ticket.validatedAt = block.timestamp;

            // Update statistics
            validatedCount++;

            // Emit events
            emit TicketTypes.TicketStatusChanged(
                ticketId,
                oldStatus,
                TicketTypes.TicketStatus.Validated,
                block.timestamp
            );
            emit TicketValidated(ticketId, msg.sender, block.timestamp);
        }
    }

    /**
     * @notice Check in ticket holder at the event
     * @dev Ticket must be validated before check-in
     * @param ticketId Unique ticket identifier
     */
    function checkIn(bytes32 ticketId) external virtual onlyGateKeeper {
        TicketTypes.Ticket storage ticket = tickets[ticketId];

        // Check-in validation
        require(ticket.issuedAt > 0, "Ticket not found");
        require(ticket.status == TicketTypes.TicketStatus.Validated, "Ticket not validated");
        require(ticket.isActive, "Ticket not active");

        // Update ticket status
        TicketTypes.TicketStatus oldStatus = ticket.status;
        ticket.status = TicketTypes.TicketStatus.CheckedIn;
        ticket.checkedInAt = block.timestamp;

        // Emit events
        emit TicketTypes.TicketStatusChanged(
            ticketId,
            oldStatus,
            TicketTypes.TicketStatus.CheckedIn,
            block.timestamp
        );
        emit TicketCheckedIn(ticketId, msg.sender, block.timestamp);
    }

    /**
     * @notice Mark ticket as used after event attendance
     * @dev Finalizes the ticket lifecycle
     * @param ticketId Unique ticket identifier
     */
    function markAsUsed(bytes32 ticketId) external virtual onlyGateKeeper {
        TicketTypes.Ticket storage ticket = tickets[ticketId];

        // Usage validation
        require(ticket.issuedAt > 0, "Ticket not found");
        require(ticket.status == TicketTypes.TicketStatus.CheckedIn, "Not checked in");

        // Update ticket status
        TicketTypes.TicketStatus oldStatus = ticket.status;
        ticket.status = TicketTypes.TicketStatus.Used;
        ticket.usedAt = block.timestamp;
        ticket.isActive = false;

        // Update statistics
        usedCount++;
        activeTicketsCipher = FHE.sub(activeTicketsCipher, FHE.asEuint64(1));

        // Emit events
        emit TicketTypes.TicketStatusChanged(
            ticketId,
            oldStatus,
            TicketTypes.TicketStatus.Used,
            block.timestamp
        );
        emit TicketUsed(ticketId, block.timestamp);
    }

    /**
     * @notice Verify ticket validity without changing status
     * @dev Read-only validation check
     * @param ticketId Unique ticket identifier
     * @return isValid True if ticket can be validated
     * @return reason Reason if invalid
     */
    function verifyTicket(bytes32 ticketId) external view returns (
        bool isValid,
        string memory reason
    ) {
        TicketTypes.Ticket storage ticket = tickets[ticketId];

        if (ticket.issuedAt == 0) {
            return (false, "Ticket not found");
        }

        if (!ticket.isActive) {
            return (false, "Ticket not active");
        }

        if (ticket.status == TicketTypes.TicketStatus.Revoked) {
            return (false, "Ticket revoked");
        }

        if (ticket.status == TicketTypes.TicketStatus.Expired) {
            return (false, "Ticket expired");
        }

        if (ticket.status == TicketTypes.TicketStatus.Used) {
            return (false, "Ticket already used");
        }

        if (
            ticket.status != TicketTypes.TicketStatus.Issued &&
            ticket.status != TicketTypes.TicketStatus.Transferred
        ) {
            return (false, "Invalid ticket status");
        }

        return (true, "Valid");
    }

    /**
     * @notice Get validation status of a ticket
     * @param ticketId Unique ticket identifier
     * @return validated Whether ticket is validated
     * @return checkedIn Whether holder has checked in
     * @return used Whether ticket has been used
     */
    function getValidationStatus(bytes32 ticketId) external view returns (
        bool validated,
        bool checkedIn,
        bool used
    ) {
        TicketTypes.Ticket storage ticket = tickets[ticketId];

        validated = ticket.status == TicketTypes.TicketStatus.Validated ||
                   ticket.status == TicketTypes.TicketStatus.CheckedIn ||
                   ticket.status == TicketTypes.TicketStatus.Used;

        checkedIn = ticket.status == TicketTypes.TicketStatus.CheckedIn ||
                   ticket.status == TicketTypes.TicketStatus.Used;

        used = ticket.status == TicketTypes.TicketStatus.Used;
    }

    /**
     * @notice Check if ticket holder can enter the event
     * @param ticketId Unique ticket identifier
     * @return canEnter True if holder can enter
     */
    function canEnterEvent(bytes32 ticketId) external view returns (bool) {
        TicketTypes.Ticket storage ticket = tickets[ticketId];

        return ticket.issuedAt > 0 &&
               ticket.isActive &&
               ticket.status == TicketTypes.TicketStatus.Validated;
    }
}