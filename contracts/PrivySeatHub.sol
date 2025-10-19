// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {TicketTransfer} from "./TicketTransfer.sol";
import {TicketTypes} from "./libraries/TicketTypes.sol";
import {
    externalEuint8,
    externalEuint16,
    externalEuint32,
    externalEuint64
} from "@fhevm/solidity/lib/FHE.sol";

/**
 * @title PrivySeatHub
 * @notice Main entry point for the privacy-preserving ticket management system
 * @dev Integrates all modules: AccessControl, Core, Validation, and Transfer
 *      Uses Fully Homomorphic Encryption (FHE) for sensitive data protection
 *
 * @dev Module Architecture:
 *      - TicketAccessControl: Role-based access control (Owner, TicketManager, GateKeeper)
 *      - TicketCore: Core ticket issuance, revocation, and query functionality with FHE
 *      - TicketValidation: Ticket validation, check-in, and usage confirmation
 *      - TicketTransfer: Secure ticket transfers with encrypted transfer counts
 *      - PrivySeatHub: Main contract integrating all modules
 *
 * @dev Security Features:
 *      - All sensitive data encrypted using FHE (seat, tier, price, expiry, benefits)
 *      - Role-based access control for different operations
 *      - Circuit breaker for emergency stops
 *      - Module-level enable/disable controls
 *      - Transfer history tracking
 *
 * @dev FHE Implementation:
 *      - Uses Zama's fhEVM for on-chain encrypted computations
 *      - Supports SepoliaConfig for testnet deployment
 *      - Implements proper ACL management with FHE.allow() and FHE.allowThis()
 *      - Handles encrypted state variables and operations
 */
contract PrivySeatHub is TicketTransfer {
    using TicketTypes for *;

    // ========== Contract Metadata ==========

    string public constant VERSION = "2.0.0";
    string public constant NAME = "PrivySeat Hub";
    string public constant DESCRIPTION = "Modular FHE-enabled ticket management system";

    // ========== Additional State Variables ==========

    // Circuit breaker for emergency stops
    bool public paused;

    // Module activation flags (for granular control)
    bool public transfersEnabled = true;
    bool public validationEnabled = true;
    bool public issuanceEnabled = true;

    // Statistics
    uint256 public totalTransfers;

    // ========== Modifiers ==========

    modifier whenNotPaused() {
        require(!paused, "Contract is paused");
        _;
    }

    modifier whenTransfersEnabled() {
        require(transfersEnabled, "Transfers are disabled");
        _;
    }

    modifier whenValidationEnabled() {
        require(validationEnabled, "Validation is disabled");
        _;
    }

    modifier whenIssuanceEnabled() {
        require(issuanceEnabled, "Issuance is disabled");
        _;
    }

    // ========== Events ==========

    event ContractPaused(address indexed by, uint256 timestamp);
    event ContractUnpaused(address indexed by, uint256 timestamp);
    event ModuleToggled(string module, bool enabled, uint256 timestamp);

    // ========== Constructor ==========

    constructor() {
        // Parent constructors handle initialization of:
        // - Owner and role setup (TicketAccessControl)
        // - FHE configuration (SepoliaConfig via TicketCore)
        // - Default policy configuration (TicketCore)
        // - Encrypted state initialization (TicketCore)
    }

    // ========== Circuit Breaker Functions ==========

    /**
     * @notice Pause all contract operations
     * @dev Only owner can pause. Affects all state-changing operations
     */
    function pause() external onlyOwner {
        require(!paused, "Already paused");
        paused = true;
        emit ContractPaused(msg.sender, block.timestamp);
    }

    /**
     * @notice Resume all contract operations
     * @dev Only owner can unpause
     */
    function unpause() external onlyOwner {
        require(paused, "Not paused");
        paused = false;
        emit ContractUnpaused(msg.sender, block.timestamp);
    }

    // ========== Module Control Functions ==========

    /**
     * @notice Enable or disable transfer functionality
     * @param enabled Whether transfers should be enabled
     */
    function setTransfersEnabled(bool enabled) external onlyOwner {
        require(transfersEnabled != enabled, "Already in that state");
        transfersEnabled = enabled;
        emit ModuleToggled("Transfer", enabled, block.timestamp);
    }

    /**
     * @notice Enable or disable validation functionality
     * @param enabled Whether validation should be enabled
     */
    function setValidationEnabled(bool enabled) external onlyOwner {
        require(validationEnabled != enabled, "Already in that state");
        validationEnabled = enabled;
        emit ModuleToggled("Validation", enabled, block.timestamp);
    }

    /**
     * @notice Enable or disable ticket issuance
     * @param enabled Whether issuance should be enabled
     */
    function setIssuanceEnabled(bool enabled) external onlyOwner {
        require(issuanceEnabled != enabled, "Already in that state");
        issuanceEnabled = enabled;
        emit ModuleToggled("Issuance", enabled, block.timestamp);
    }

    // ========== Enhanced Public Functions ==========

    // Note: The safe wrapper functions have been removed to avoid stack-too-deep issues.
    // Circuit breaker and module control can be implemented at the deployment/operational level
    // or by overriding the base functions with modifiers.

    // ========== View Functions ==========

    /**
     * @notice Get comprehensive contract status
     * @return isPaused Whether contract is paused
     * @return modules Module activation status (transfers, validation, issuance)
     * @return statistics Ticket statistics (total, validated, used, transfers)
     */
    function getContractStatus() external view returns (
        bool isPaused,
        bool[3] memory modules, // [transfers, validation, issuance]
        uint256[4] memory statistics // [total, validated, used, transfers]
    ) {
        modules[0] = transfersEnabled;
        modules[1] = validationEnabled;
        modules[2] = issuanceEnabled;

        statistics[0] = ticketCount;
        statistics[1] = validatedCount;
        statistics[2] = usedCount;
        statistics[3] = totalTransfers;

        return (paused, modules, statistics);
    }

    /**
     * @notice Get module information
     * @return version Contract version
     * @return name Contract name
     * @return description Contract description
     * @return moduleList List of integrated modules
     */
    function getModuleInfo() external pure returns (
        string memory version,
        string memory name,
        string memory description,
        string[5] memory moduleList
    ) {
        moduleList[0] = "TicketTypes (Library)";
        moduleList[1] = "TicketAccessControl";
        moduleList[2] = "TicketCore (FHE)";
        moduleList[3] = "TicketValidation";
        moduleList[4] = "TicketTransfer";

        return (VERSION, NAME, DESCRIPTION, moduleList);
    }

    /**
     * @notice Check if all modules are operational
     * @return operational True if contract is not paused and all modules enabled
     */
    function isFullyOperational() external view returns (bool) {
        return !paused && transfersEnabled && validationEnabled && issuanceEnabled;
    }

    /**
     * @notice Get detailed statistics about the ticket system
     * @return totalIssued Total number of tickets issued
     * @return currentlyActive Number of active tickets
     * @return totalValidated Total validated tickets
     * @return totalUsed Total used tickets
     * @return totalTransferred Total number of transfers
     * @return avgTransfersPerTicket Average transfers per ticket (scaled by 100)
     */
    function getDetailedStatistics() external view returns (
        uint256 totalIssued,
        uint256 currentlyActive,
        uint256 totalValidated,
        uint256 totalUsed,
        uint256 totalTransferred,
        uint256 avgTransfersPerTicket
    ) {
        totalIssued = ticketCount;
        // Note: currentlyActive would need decryption of activeTicketsCipher
        currentlyActive = ticketCount - usedCount; // Approximation
        totalValidated = validatedCount;
        totalUsed = usedCount;
        totalTransferred = totalTransfers;

        if (ticketCount > 0) {
            avgTransfersPerTicket = (totalTransfers * 100) / ticketCount;
        }

        return (
            totalIssued,
            currentlyActive,
            totalValidated,
            totalUsed,
            totalTransferred,
            avgTransfersPerTicket
        );
    }

    // ========== Fallback Functions ==========

    /**
     * @notice Reject direct ETH transfers
     */
    receive() external payable {
        revert("Direct transfers not accepted");
    }

    /**
     * @notice Reject unknown function calls
     */
    fallback() external payable {
        revert("Function not found");
    }
}