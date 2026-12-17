// SPDX-License-Identifier: MIT
pragma solidity ^0.8;

import {Test} from "forge-std/Test.sol";
import {SimpleToken} from "../src/SimpleToken.sol";
import {TokenICO} from "../src/TokenIco.sol";

contract TokenICOTest is Test {
    event Sell(address indexed _buyer, uint256 _numberOfTokens);

    SimpleToken token;
    TokenICO tokenIco;

    address owner = address(0x1);

    function setUp() public {
        vm.startPrank(owner);
        token = new SimpleToken(10);
        tokenIco = new TokenICO(token, 1 ether);

        token.transfer(address(tokenIco), 2 * (10 ** 18));
        vm.stopPrank();
    }

    function test_Deployment() public view {
        assertEq(1 ether, tokenIco.tokenPrice());
        assertEq(owner, tokenIco.owner());
        assertEq(2 * (10 ** 18), token.balanceOf(address(tokenIco)));
    }

    function test_Buy() public {
        address bob = address(0x2);
        assertEq(0, token.balanceOf(bob));

        vm.startPrank(bob);
        vm.deal(bob, 3 ether);

        vm.expectEmit(true, false, false, true);
        emit Sell(bob, 1 * (10 ** 18));

        tokenIco.buy{value: 1 ether}(1);

        vm.stopPrank();
        assertEq(1 * (10 ** 18), token.balanceOf(bob));
    }

    function testRevert_Buy_InsuffucientTokens() public {
        address bob = address(0x2);
        assertEq(0, token.balanceOf(bob));

        vm.startPrank(bob);
        vm.deal(bob, 3 ether);
        vm.expectRevert("Insufficent tokens");
        tokenIco.buy{value: 3 ether}(3);

        vm.stopPrank();
        assertEq(0, token.balanceOf(bob));
    }

    function testRevert_Buy_InsuffucientEth() public {
        address bob = address(0x2);
        assertEq(0, token.balanceOf(bob));

        vm.startPrank(bob);
        vm.deal(bob, 3 ether);
        vm.expectRevert("Invalid ETH value");
        tokenIco.buy{value: 1 ether}(2);

        vm.stopPrank();
        assertEq(0, token.balanceOf(bob));
    }

    function test_EndSale() public {
        address bob = address(0x2);

        vm.startPrank(bob);
        vm.deal(bob, 3 ether);
        tokenIco.buy{value: 1 ether}(1);
        vm.stopPrank();

        uint256 ownerBalance = token.balanceOf(owner);
        uint256 ethBalance = address(tokenIco).balance;

        vm.startPrank(owner);
        tokenIco.endSale();
        vm.stopPrank();

        assertEq(ownerBalance + 1 * (10 ** 18), token.balanceOf(owner));
        assertEq(ethBalance, address(owner).balance);
        assertEq(0, address(tokenIco).balance);
    }

    function testRevert_EndSale_NotOwner() public {
        address bob = address(0x2);

        vm.startPrank(bob);
        vm.deal(bob, 3 ether);
        tokenIco.buy{value: 1 ether}(1);
        vm.stopPrank();

        uint256 bobBalance = token.balanceOf(bob);
        uint256 ethBalance = address(tokenIco).balance;

        vm.startPrank(bob);
        vm.expectRevert("Not owner");
        tokenIco.endSale();
        vm.stopPrank();

        assertEq(bobBalance, token.balanceOf(bob));
        assertEq(0, address(owner).balance);
        assertEq(ethBalance, address(tokenIco).balance);
    }

    function testRevert_Buy_AfterEndSale() public {
        address bob = address(0x2);

        vm.startPrank(bob);
        vm.deal(bob, 3 ether);
        tokenIco.buy{value: 1 ether}(1);
        vm.stopPrank();

        vm.startPrank(owner);
        tokenIco.endSale();
        vm.stopPrank();

        vm.startPrank(bob);
        vm.expectRevert("Sale ended");
        tokenIco.buy{value: 1 ether}(1);
        vm.stopPrank();
    }
}
