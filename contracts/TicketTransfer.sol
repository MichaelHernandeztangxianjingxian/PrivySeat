// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint8} from "@fhevm/solidity/lib/FHE.sol";
import {TicketTypes} from "./libraries/TicketTypes.sol";
import {TicketValidation} from "./TicketValidation.sol";

/**
 * @title TicketTransfer
 * @notice Manages secure ticket transfers between holders
 * @dev Handles FHE-encrypted transfer counts and history
 */
abstract contract TicketTransfer is TicketValidation {
    using TicketTypes for *;

    // ========== Transfer State ==========

    struct TransferRecord {
        bytes32 ticketId;
        address from;
        address to;
        uint256 timestamp;
        uint256 transferNumber;
    }

    // Transfer history tracking
    mapping(bytes32 => TransferRecord[]) public transferHistory;
    mapping(address => mapping(address => uint256)) public userTransferCount;

    // ========== Transfer Events ==========

    event TransferInitiated(
        bytes32 indexed ticketId,
        address indexed from,
        address indexed to,
        uint256 timestamp
    );

    event TransferCompleted(
        bytes32 indexed ticketId,
        address indexed from,
        address indexed to,
        uint256 transferNumber
    );

    event TransferFailed(
        bytes32 indexed ticketId,
        string reason
    );

    // ========== Transfer Functions ==========

    /**
     * @notice Transfer ticket to a new holder
     * @dev Updates encrypted transfer count and manages access permissions
     * @param ticketId Unique ticket identifier
     * @param newHolder Address of the new ticket holder
     */
    function transferTicket(bytes32 ticketId, address newHolder) external virtual {
        require(newHolder != address(0), "Invalid new holder");
        require(newHolder != msg.sender, "Cannot transfer to self");

        TicketTypes.Ticket storage ticket = tickets[ticketId];

        // Transfer validation
        require(ticket.issuedAt > 0, "Ticket not found");
        require(ticket.holder == msg.sender, "Not ticket holder");
        require(ticket.isTransferable, "Ticket not transferable");
        require(ticket.isActive, "Ticket not active");
        require(
            ticket.status == TicketTypes.TicketStatus.Issued ||
            ticket.status == TicketTypes.TicketStatus.Transferred,
            "Invalid status for transfer"
        );

        // Store old holder for event
        address oldHolder = ticket.holder;

        // Update ticket holder
        ticket.holder = newHolder;

        // Increment encrypted transfer count
        ticket.transferCountCipher = FHE.add(ticket.transferCountCipher, FHE.asEuint8(1));

        // Update ticket status
        TicketTypes.TicketStatus oldStatus = ticket.status;
        ticket.status = TicketTypes.TicketStatus.Transferred;

        // Grant new holder access to all encrypted data
        _grantTicketAccess(ticket, newHolder);

        // Update holder tickets mapping
        _removeFromHolderTickets(oldHolder, ticketId);
        holderTickets[newHolder].push(ticketId);

        // Record transfer history
        transferHistory[ticketId].push(TransferRecord({
            ticketId: ticketId,
            from: oldHolder,
            to: newHolder,
            timestamp: block.timestamp,
            transferNumber: transferHistory[ticketId].length + 1
        }));

        // Update user transfer statistics
        userTransferCount[oldHolder][newHolder]++;

        // Emit events
        emit TicketTypes.TicketTransferred(ticketId, oldHolder, newHolder, block.timestamp);
        emit TicketTypes.TicketStatusChanged(
            ticketId,
            oldStatus,
            TicketTypes.TicketStatus.Transferred,
            block.timestamp
        );
        emit TransferCompleted(
            ticketId,
            oldHolder,
            newHolder,
            transferHistory[ticketId].length
        );
    }

    /**
     * @notice Batch transfer multiple tickets
     * @dev Efficiently transfer multiple tickets to the same recipient
     * @param ticketIds Array of ticket identifiers
     * @param newHolder Address of the new holder for all tickets
     */
    function batchTransferTickets(
        bytes32[] calldata ticketIds,
        address newHolder
    ) external {
        require(newHolder != address(0), "Invalid new holder");
        require(newHolder != msg.sender, "Cannot transfer to self");
        require(ticketIds.length > 0, "Empty array");
        require(ticketIds.length <= 50, "Too many tickets"); // Gas limit protection

        for (uint256 i = 0; i < ticketIds.length; i++) {
            bytes32 ticketId = ticketIds[i];
            TicketTypes.Ticket storage ticket = tickets[ticketId];

            // Skip if transfer conditions not met
            if (
                ticket.issuedAt == 0 ||
                ticket.holder != msg.sender ||
                !ticket.isTransferable ||
                !ticket.isActive ||
                (ticket.status != TicketTypes.TicketStatus.Issued &&
                 ticket.status != TicketTypes.TicketStatus.Transferred)
            ) {
                emit TransferFailed(ticketId, "Transfer conditions not met");
                continue;
            }

            // Process transfer
            address oldHolder = ticket.holder;
            ticket.holder = newHolder;
            ticket.transferCountCipher = FHE.add(ticket.transferCountCipher, FHE.asEuint8(1));

            TicketTypes.TicketStatus oldStatus = ticket.status;
            ticket.status = TicketTypes.TicketStatus.Transferred;

            // Grant access to new holder
            _grantTicketAccess(ticket, newHolder);

            // Update mappings
            _removeFromHolderTickets(oldHolder, ticketId);
            holderTickets[newHolder].push(ticketId);

            // Record history
            transferHistory[ticketId].push(TransferRecord({
                ticketId: ticketId,
                from: oldHolder,
                to: newHolder,
                timestamp: block.timestamp,
                transferNumber: transferHistory[ticketId].length + 1
            }));

            userTransferCount[oldHolder][newHolder]++;

            // Emit events
            emit TicketTypes.TicketTransferred(ticketId, oldHolder, newHolder, block.timestamp);
            emit TicketTypes.TicketStatusChanged(
                ticketId,
                oldStatus,
                TicketTypes.TicketStatus.Transferred,
                block.timestamp
            );
            emit TransferCompleted(
                ticketId,
                oldHolder,
                newHolder,
                transferHistory[ticketId].length
            );
        }
    }

    /**
     * @notice Request transfer approval (for future implementation)
     * @dev Placeholder for implementing transfer approval workflow
     * @param ticketId Ticket to transfer
     * @param requestedHolder Desired new holder
     */
    function requestTransfer(bytes32 ticketId, address requestedHolder) external view {
        // Future implementation for transfer approval workflow
        revert("Transfer requests not yet implemented");
    }

    // ========== Internal Helper Functions ==========

    /**
     * @notice Grant new holder access to all encrypted ticket data
     * @dev Internal function to manage FHE access permissions
     */
    function _grantTicketAccess(
        TicketTypes.Ticket storage ticket,
        address newHolder
    ) internal {
        FHE.allow(ticket.seatNumberCipher, newHolder);
        FHE.allow(ticket.seatTierCipher, newHolder);
        FHE.allow(ticket.accessLevelCipher, newHolder);
        FHE.allow(ticket.basePriceCipher, newHolder);
        FHE.allow(ticket.finalPriceCipher, newHolder);
        FHE.allow(ticket.expiryTimeCipher, newHolder);
        FHE.allow(ticket.benefitPointsCipher, newHolder);
        FHE.allow(ticket.transferCountCipher, newHolder);
    }

    /**
     * @notice Remove ticket from holder's list
     * @dev Helper to maintain holder tickets mapping
     */
    function _removeFromHolderTickets(address holder, bytes32 ticketId) internal {
        bytes32[] storage tickets = holderTickets[holder];
        uint256 length = tickets.length;

        for (uint256 i = 0; i < length; i++) {
            if (tickets[i] == ticketId) {
                // Move last element to this position and pop
                tickets[i] = tickets[length - 1];
                tickets.pop();
                break;
            }
        }
    }

    // ========== Query Functions ==========

    /**
     * @notice Get transfer history for a ticket
     * @param ticketId Unique ticket identifier
     * @return history Array of transfer records
     */
    function getTransferHistory(bytes32 ticketId)
        external
        view
        returns (TransferRecord[] memory)
    {
        return transferHistory[ticketId];
    }

    /**
     * @notice Get transfer count between two users
     * @param from Source address
     * @param to Destination address
     * @return count Number of transfers
     */
    function getTransferCount(address from, address to)
        external
        view
        returns (uint256)
    {
        return userTransferCount[from][to];
    }

    /**
     * @notice Check if ticket can be transferred
     * @param ticketId Unique ticket identifier
     * @return canTransfer True if transfer is possible
     * @return reason Reason if transfer not possible
     */
    function canTransferTicket(bytes32 ticketId)
        external
        view
        returns (bool canTransfer, string memory reason)
    {
        TicketTypes.Ticket storage ticket = tickets[ticketId];

        if (ticket.issuedAt == 0) {
            return (false, "Ticket not found");
        }

        if (!ticket.isTransferable) {
            return (false, "Ticket not transferable");
        }

        if (!ticket.isActive) {
            return (false, "Ticket not active");
        }

        if (
            ticket.status != TicketTypes.TicketStatus.Issued &&
            ticket.status != TicketTypes.TicketStatus.Transferred
        ) {
            return (false, "Invalid status for transfer");
        }

        return (true, "Can transfer");
    }

    /**
     * @notice Get number of times a ticket has been transferred
     * @param ticketId Unique ticket identifier
     * @return transfers Number of transfers
     */
    function getTicketTransferCount(bytes32 ticketId)
        external
        view
        returns (uint256)
    {
        return transferHistory[ticketId].length;
    }
}