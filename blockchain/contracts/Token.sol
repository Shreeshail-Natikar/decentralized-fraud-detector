// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

// Interface for the ControlContract to allow the Token to call its checks
interface IControlContract {
    // Function that the ControlContract must implement to check if a transfer is allowed.
    function isTransferAllowed(address _from, address _to, uint256 _amount) external view returns (bool);
}

// Custom Token Contract
contract Token is ERC20, Ownable {
    // Address of the Control Contract
    IControlContract public controlContract;

    // Constructor: Creates the token and mints all initial supply to the deployer.
    constructor() ERC20("Fraud Detection Token", "FDT") Ownable(msg.sender) {
        // Mint 1,000,000 tokens to the contract deployer
        _mint(msg.sender, 1000000 * 10**decimals());
    }

    // --- Core ERC-20 Transfer Override ---
    // This is the critical change: every transfer goes through a check.
    function _update(address from, address to, uint256 value) internal override {
        if (from != address(0) && to != address(0) && address(controlContract) != address(0)) {
            // 1. Call the external ControlContract to see if the transfer is allowed.
            require(
                controlContract.isTransferAllowed(from, to, value),
                "Transfer blocked by ControlContract."
            );
        }
        
        // 2. Execute the actual token balance update if the check passes
        super._update(from, to, value);
    }
    
    // --- Management Functions (Owner Only) ---
    
    // Function to set the address of the ControlContract
    function setControlContract(address _controlContract) public onlyOwner {
        require(_controlContract != address(0), "ControlContract address cannot be zero.");
        controlContract = IControlContract(_controlContract);
    }

    // Function for the Token owner (which is the deployer) to mint more tokens
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }
}