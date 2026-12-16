// SPDX-License-Identifier: MIT
pragma solidity ^0.8;

import {Script, console} from "forge-std/Script.sol";
import {SimpleToken} from "../src/SimpleToken.sol";
import {TokenICO} from "../src/TokenIco.sol";

contract DeployScript is Script {
    function run() public {
        uint256 totalSupply = 1_000_000;
        uint256 tokenPrice = 0.0001 ether;
        uint256 provisionTokens = 750_000 * 10 ** 18;

        vm.startBroadcast();
        SimpleToken token = new SimpleToken(totalSupply);
        TokenICO sale = new TokenICO(token, tokenPrice);
        token.transfer(address(sale), provisionTokens);
        vm.stopBroadcast();

        console.log("SimpleToken", address(token));
        console.log("TokenIco", address(sale));
    }
}
