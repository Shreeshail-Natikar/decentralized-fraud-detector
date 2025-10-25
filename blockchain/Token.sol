// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

// Define the interface for the contract that handles freezing logic
interface IControlContract {
    function isFrozen(address account) external view returns (bool);
}

contract MyFraudDetectionToken is ERC20, Ownable {
    // Address of the ControlContract, which holds the freeze logic
    address public controlContractAddress;

    constructor(string memory name, string memory symbol, address initialOwner) 
        ERC20(name, symbol) Ownable(initialOwner) {
        // Mint an initial supply to the owner for testing purposes
        _mint(initialOwner, 1000000 * 10**18);
    }

    // --- Admin Functions ---

    // Set the address of the ControlContract after deployment
    function setControlContract(address _controlContractAddress) public onlyOwner {
        controlContractAddress = _controlContractAddress;
    }

    // --- Core ERC20 Functions (Modified) ---

    // Override _update to check the freeze status before any transfer
    function _update(
        address from,
        address to,
        uint256 value
    ) internal override {
        // Check if the sender or receiver is frozen using the external ControlContract
        if (controlContractAddress != address(0)) {
            IControlContract control = IControlContract(controlContractAddress);
            require(!control.isFrozen(from), "Token: Sender account is frozen by fraud detection system.");
            require(!control.isFrozen(to), "Token: Receiver account is frozen by fraud detection system.");
        }
        super._update(from, to, value);
    }
}