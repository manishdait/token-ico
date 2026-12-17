// SPDX-License-Identifier: MIT
pragma solidity ^0.8;

import {IERC20} from "./SimpleToken.sol";

event Sell(address indexed _buyer, uint256 _numberOfTokens);

contract TokenICO {
    address public owner;
    uint256 public tokenPrice;
    uint256 public tokenSold;

    IERC20 token;
    bool paused;

    constructor(IERC20 _token, uint256 _tokenPrice) {
        owner = msg.sender;
        token = _token;
        tokenPrice = _tokenPrice;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    modifier requireNotPause() {
        require(!paused, "Sale ended");
        _;
    }

    function totalPrice(uint256 _numberOfTokens) internal view returns (uint256) {
        return tokenPrice * _numberOfTokens;
    }

    function buy(uint256 _numberOfTokens) external payable requireNotPause {
        uint256 availableTokens = token.balanceOf(address(this));
        uint256 requiredTokens = _numberOfTokens * (10 ** 18); 

        require(availableTokens >= requiredTokens, "Insufficent tokens");
        require(msg.value == totalPrice(_numberOfTokens), "Invalid ETH value");
        require(token.transfer(msg.sender, requiredTokens));

        tokenSold += requiredTokens;

        emit Sell(msg.sender, requiredTokens);
    }

    function endSale() external onlyOwner requireNotPause {
        uint256 availableTokens = token.balanceOf(address(this));
        if (availableTokens > 0) {
            token.transfer(owner, availableTokens);
        }

        uint256 balance = address(this).balance;
        (bool success,) = payable(owner).call{value: balance}("");
        require(success, "Failed to pause");

        paused = true;
    }
}
