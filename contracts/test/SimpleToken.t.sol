// SPDX-License-Identifier: MIT
pragma solidity ^0.8;

import {Test} from "forge-std/Test.sol";
import {SimpleToken} from "../src/SimpleToken.sol";

contract SimpleTokenTest is Test {
    event Transfer(address indexed _from, address indexed _to, uint256 _value);
    event Approval(address indexed _owner, address indexed _spender, uint256 _value);

    SimpleToken token;

    address owner = address(0x1);

    function setUp() public {
        vm.startPrank(owner);
        token = new SimpleToken(10);
        vm.stopPrank();
    }

    function test_Deployment() public view {
        assertEq("SimpleToken", token.name());
        assertEq("SIMP", token.symbol());
        assertEq(18, token.decimals());

        uint256 estimatedTotalSupply = 10 * 10 ** 18;
        assertEq(estimatedTotalSupply, token.totalSupply());
        assertEq(estimatedTotalSupply, token.balanceOf(owner));
    }

    function test_Transfer() public {
        address to = address(0x2);
        assertEq(0, token.balanceOf(to));

        uint256 ownerBalance = token.balanceOf(owner);
        uint256 value = 1 * 10 ** 18;

        vm.startPrank(owner);
        vm.expectEmit(true, true, false, true);
        emit Transfer(owner, to, value);

        token.transfer(to, value);

        vm.stopPrank();

        assertEq(value, token.balanceOf(to));
        assertEq(ownerBalance - value, token.balanceOf(owner));
    }

    function testRevert_Transfer_InsufficentFunds() public {
        address to = address(0x2);
        assertEq(0, token.balanceOf(to));

        uint256 ownerBalance = token.balanceOf(owner);
        uint256 value = 1000 * 10 ** 18;

        vm.startPrank(owner);
        vm.expectRevert("Not enough funds");

        token.transfer(to, value);

        vm.stopPrank();

        assertEq(ownerBalance, token.balanceOf(owner));
        assertEq(0, token.balanceOf(to));
    }

    function testRevert_Transfer_ToZeroAddress() public {
        address to = address(0x0);
        assertEq(0, token.balanceOf(to));

        uint256 ownerBalance = token.balanceOf(owner);
        uint256 value = 1 * 10 ** 18;

        vm.startPrank(owner);
        vm.expectRevert("ERC20: transfer to zero address");

        token.transfer(to, value);

        vm.stopPrank();

        assertEq(0, token.balanceOf(to));
        assertEq(ownerBalance, token.balanceOf(owner));
    }

    function testRevert_Transfer_FromZeroAddress() public {
        address from = address(0x0);
        address to = address(0x2);

        assertEq(0, token.balanceOf(from));
        assertEq(0, token.balanceOf(to));

        uint256 value = 1 * 10 ** 18;

        vm.startPrank(from);
        vm.expectRevert("ERC20: transfer from zero address");

        token.transfer(to, value);

        vm.stopPrank();

        assertEq(0, token.balanceOf(from));
        assertEq(0, token.balanceOf(to));
    }

    function test_Approve() public {
        address spender = address(0x2);
        assertEq(0, token.allowance(owner, spender));

        uint256 spenderBalance = token.balanceOf(spender);
        uint256 ownerBalance = token.balanceOf(owner);
        uint256 value = 1 * 10 ** 18;

        vm.startPrank(owner);
        vm.expectEmit(true, true, false, true);
        emit Approval(owner, spender, value);

        token.approve(spender, value);

        vm.stopPrank();

        assertEq(value, token.allowance(owner, spender));
        assertEq(spenderBalance, token.balanceOf(spender));
        assertEq(ownerBalance, token.balanceOf(owner));
    }

    function testRevert_Approve_SpenderZeroAddress() public {
        address spender = address(0x0);
        assertEq(0, token.allowance(owner, spender));

        uint256 spenderBalance = token.balanceOf(spender);
        uint256 ownerBalance = token.balanceOf(owner);

        uint256 value = 1 * 10 ** 18;

        vm.startPrank(owner);
        vm.expectRevert("ERC20: approve to zero address");
        token.approve(spender, value);
        vm.stopPrank();

        assertEq(0, token.allowance(owner, spender));
        assertEq(spenderBalance, token.balanceOf(spender));
        assertEq(ownerBalance, token.balanceOf(owner));
    }

    function testRevert_Approve_OwnerZeroAddress() public {
        owner = address(0x0);
        address spender = address(0x1);
        assertEq(0, token.allowance(owner, spender));

        uint256 spenderBalance = token.balanceOf(spender);
        uint256 ownerBalance = token.balanceOf(owner);

        uint256 value = 1 * 10 ** 18;

        vm.startPrank(owner);
        vm.expectRevert("ERC20: approve from zero address");
        token.approve(spender, value);
        vm.stopPrank();

        assertEq(0, token.allowance(owner, spender));
        assertEq(spenderBalance, token.balanceOf(spender));
        assertEq(ownerBalance, token.balanceOf(owner));
    }

    function test_TransferFrom() public {
        address spender = address(0x2);
        uint256 value = 1 * 10 ** 18;

        vm.startPrank(owner);
        token.approve(spender, value);
        assertEq(value, token.allowance(owner, spender));
        vm.stopPrank();

        address bob = address(0x3);
        assertEq(0, token.balanceOf(bob));

        uint256 spenderBalance = token.balanceOf(spender);
        uint256 ownerBalance = token.balanceOf(owner);

        vm.startPrank(spender);
        vm.expectEmit(true, true, false, true);
        emit Approval(owner, spender, 0);

        vm.expectEmit(true, true, false, true);
        emit Transfer(owner, bob, value);

        token.transferFrom(owner, bob, value);
        vm.stopPrank();

        assertEq(value, token.balanceOf(bob));
        assertEq(ownerBalance - value, token.balanceOf(owner));
        assertEq(spenderBalance, token.balanceOf(spender));

        assertEq(0, token.allowance(owner, spender));
    }

    function testRevert_TransferFrom_InsufficientAllowance() public {
        address spender = address(0x2);
        assertEq(0, token.allowance(owner, spender));

        uint256 value = 1 * 10 ** 18;
        address bob = address(0x3);
        assertEq(0, token.balanceOf(bob));

        uint256 spenderBalance = token.balanceOf(spender);
        uint256 ownerBalance = token.balanceOf(owner);

        vm.startPrank(spender);
        vm.expectRevert("Not enough allowance");
        token.transferFrom(owner, bob, value);
        vm.stopPrank();

        assertEq(0, token.balanceOf(bob));
        assertEq(ownerBalance, token.balanceOf(owner));
        assertEq(spenderBalance, token.balanceOf(spender));
    }

    function testRevert_TransferFrom_OwnerHasInsufficientFunds() public {
        address spender = address(0x2);
        uint256 value = 1000 * 10 ** 18;

        vm.startPrank(owner);
        token.approve(spender, value);
        assertEq(value, token.allowance(owner, spender));
        vm.stopPrank();

        address bob = address(0x3);
        assertEq(0, token.balanceOf(bob));

        uint256 spenderBalance = token.balanceOf(spender);
        uint256 ownerBalance = token.balanceOf(owner);

        vm.startPrank(spender);
        vm.expectRevert("Not enough funds");
        token.transferFrom(owner, bob, value);
        vm.stopPrank();

        assertEq(0, token.balanceOf(bob));
        assertEq(ownerBalance, token.balanceOf(owner));
        assertEq(spenderBalance, token.balanceOf(spender));

        assertEq(value, token.allowance(owner, spender));
    }

    function testRevert_TransferFrom_ToZeroAddress() public {
        address spender = address(0x2);
        uint256 value = 1000 * 10 ** 18;

        vm.startPrank(owner);
        token.approve(spender, value);
        assertEq(value, token.allowance(owner, spender));
        vm.stopPrank();

        address bob = address(0x0);
        assertEq(0, token.balanceOf(bob));

        uint256 spenderBalance = token.balanceOf(spender);
        uint256 ownerBalance = token.balanceOf(owner);

        vm.startPrank(spender);
        vm.expectRevert("ERC20: transfer to zero address");
        token.transferFrom(owner, bob, value);
        vm.stopPrank();

        assertEq(ownerBalance, token.balanceOf(owner));
        assertEq(spenderBalance, token.balanceOf(spender));
        assertEq(value, token.allowance(owner, spender));
    }
}
