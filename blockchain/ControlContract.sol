// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/access/Ownable.sol";
import "./Token.sol"; // Import the interface and contract definition

/**
 * @title ControlContract
 * @dev Manages the state of frozen accounts and provides the check function
 * that is called by the Token contract to block transactions.
 * It is also the only contract that the off-chain Agent interacts with.
 */
contract ControlContract is Ownable {
    // A mapping to store the frozen status of a recipient address.
    mapping(address => bool) public frozenAccounts;

    // The address of the Agent's wallet that is allowed to trigger freeze actions.
    address public agentAddress;

    // The address of the Token contract it is managing.
    address public tokenAddress;

    // Events for logging actions to the blockchain (critical for off-chain monitoring)
    event TransferFrozen(address indexed recipient, address indexed agent);
    event TransferUnfrozen(address indexed recipient, address indexed owner);

    // --- Constructor ---
    // Sets the contract deployer as the owner and initializes the token address.
    constructor(address _tokenAddress) Ownable(msg.sender) {
        require(_tokenAddress != address(0), "Token address cannot be zero.");
        tokenAddress = _tokenAddress;
    }

    // --- Core Logic: Check Function (Called by the Token) ---

    /**
     * @dev Called by the Token contract's _update function to verify if a transfer is allowed.
     * This function is READ-ONLY (view).
     * @param _from The address sending the tokens.
     * @param _to The address receiving the tokens.
     * @param _amount The amount of tokens being sent.
     * @return bool True if the transfer is allowed, false otherwise.
     */
    function isTransferAllowed(address _from, address _to, uint256 _amount) 
        external 
        view 
        returns (bool) 
    {
        // 1. The sender cannot be frozen.
        if (frozenAccounts[_from]) {
            return false;
        }

        // 2. The recipient cannot be frozen.
        if (frozenAccounts[_to]) {
            return false;
        }

        // 3. Prevent freezing the control contract itself or the token contract.
        if (_from == tokenAddress || _to == tokenAddress || 
            _from == address(this) || _to == address(this)) {
            return true;
        }

        // All checks passed, transfer is allowed.
        return true;
    }

    // --- Agent Action Module (Called by the off-chain Agent) ---

    /**
     * @dev Called by the trusted off-chain Agent to instantly freeze a recipient's ability to transact.
     * @param _recipient The address to be frozen.
     */
    function freezeTransfer(address _recipient) public {
        // Only the pre-approved Agent can call this function.
        require(msg.sender == agentAddress, "Only the authorized Agent can freeze.");
        require(_recipient != address(0), "Recipient address cannot be zero.");
        
        // Prevents freezing key contracts/wallets.
        require(_recipient != tokenAddress && _recipient != address(this) && _recipient != agentAddress, "Cannot freeze core addresses.");

        if (!frozenAccounts[_recipient]) {
            frozenAccounts[_recipient] = true;
            emit TransferFrozen(_recipient, msg.sender);
        }
    }

    // --- Admin/Owner Functions (Called by System Admin/Auditor) ---

    /**
     * @dev Allows the contract owner (System Admin) to unfreeze an account.
     * @param _recipient The address to be unfrozen.
     */
    function unfreezeTransfer(address _recipient) public onlyOwner {
        require(_recipient != address(0), "Recipient address cannot be zero.");

        if (frozenAccounts[_recipient]) {
            frozenAccounts[_recipient] = false;
            emit TransferUnfrozen(_recipient, msg.sender);
        }
    }

    /**
     * @dev Sets the address of the trusted off-chain Agent. Only callable by the contract owner.
     * @param _agentAddress The public address of the Agent's wallet.
     */
    function setAgentAddress(address _agentAddress) public onlyOwner {
        require(_agentAddress != address(0), "Agent address cannot be zero.");
        agentAddress = _agentAddress;
    }
}