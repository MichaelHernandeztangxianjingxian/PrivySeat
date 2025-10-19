// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {TicketTypes} from "./libraries/TicketTypes.sol";

/**
 * @title TicketAccessControl
 * @notice Role-based access control for the ticket system
 * @dev Manages Owner, TicketManager, and GateKeeper roles
 */
abstract contract TicketAccessControl {
    // ========== State Variables ==========

    address public owner;
    mapping(address => bool) public ticketManagers;
    mapping(address => bool) public gateKeepers;

    // ========== Modifiers ==========

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    modifier onlyTicketManager() {
        require(ticketManagers[msg.sender], "Not ticket manager");
        _;
    }

    modifier onlyGateKeeper() {
        require(gateKeepers[msg.sender], "Not gate keeper");
        _;
    }

    modifier onlyAuthorized() {
        require(
            msg.sender == owner ||
            ticketManagers[msg.sender] ||
            gateKeepers[msg.sender],
            "Not authorized"
        );
        _;
    }

    // ========== Constructor ==========

    constructor() {
        owner = msg.sender;
        ticketManagers[msg.sender] = true;
        emit TicketTypes.RoleGranted(msg.sender, "Owner");
        emit TicketTypes.RoleGranted(msg.sender, "TicketManager");
    }

    // ========== Role Management Functions ==========

    /**
     * @notice Grant ticket manager role to an account
     * @param account Address to grant the role
     */
    function grantTicketManager(address account) external onlyOwner {
        require(account != address(0), "Invalid address");
        require(!ticketManagers[account], "Already ticket manager");

        ticketManagers[account] = true;
        emit TicketTypes.RoleGranted(account, "TicketManager");
    }

    /**
     * @notice Revoke ticket manager role from an account
     * @param account Address to revoke the role
     */
    function revokeTicketManager(address account) external onlyOwner {
        require(ticketManagers[account], "Not ticket manager");

        ticketManagers[account] = false;
        emit TicketTypes.RoleRevoked(account, "TicketManager");
    }

    /**
     * @notice Grant gate keeper role to an account
     * @param account Address to grant the role
     */
    function grantGateKeeper(address account) external onlyOwner {
        require(account != address(0), "Invalid address");
        require(!gateKeepers[account], "Already gate keeper");

        gateKeepers[account] = true;
        emit TicketTypes.RoleGranted(account, "GateKeeper");
    }

    /**
     * @notice Revoke gate keeper role from an account
     * @param account Address to revoke the role
     */
    function revokeGateKeeper(address account) external onlyOwner {
        require(gateKeepers[account], "Not gate keeper");

        gateKeepers[account] = false;
        emit TicketTypes.RoleRevoked(account, "GateKeeper");
    }

    /**
     * @notice Transfer ownership to a new account
     * @param newOwner Address of the new owner
     */
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "Invalid address");
        require(newOwner != owner, "Same owner");

        address oldOwner = owner;
        owner = newOwner;

        // Grant new owner ticket manager role
        ticketManagers[newOwner] = true;

        emit TicketTypes.RoleRevoked(oldOwner, "Owner");
        emit TicketTypes.RoleGranted(newOwner, "Owner");
        emit TicketTypes.RoleGranted(newOwner, "TicketManager");
    }

    // ========== View Functions ==========

    /**
     * @notice Check if an account has ticket manager role
     * @param account Address to check
     * @return hasRole True if account has the role
     */
    function isTicketManager(address account) external view returns (bool) {
        return ticketManagers[account];
    }

    /**
     * @notice Check if an account has gate keeper role
     * @param account Address to check
     * @return hasRole True if account has the role
     */
    function isGateKeeper(address account) external view returns (bool) {
        return gateKeepers[account];
    }

    /**
     * @notice Check if an account has any administrative role
     * @param account Address to check
     * @return hasRole True if account has any role
     */
    function isAuthorized(address account) external view returns (bool) {
        return account == owner || ticketManagers[account] || gateKeepers[account];
    }
}