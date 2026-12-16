// SPDX-License-Identifier: MIT
pragma solidity ^0.8;

event Transfer(address indexed _from, address indexed _to, uint256 _value);
event Approval(address indexed _owner, address indexed _spender, uint256 _value);

interface IERC20 {
    function balanceOf(address _owner) external view returns (uint256 balance);
    function transfer(address _to, uint256 _value) external returns (bool success);
    function approve(address _spender, uint256 _value) external returns (bool success);
    function allowance(address _owner, address _spender) external view returns (uint256 remaining);
    function transferFrom(address _from, address _to, uint256 _value) external returns (bool success);
}

contract SimpleToken is IERC20 {
    string public name;
    string public symbol;
    uint8 public decimals;
    uint256 public totalSupply;

    mapping(address => uint256) private _balances;
    mapping(address => mapping(address => uint256)) private _allowances;

    constructor(uint256 _initialSupply) {
        name = "SimpleToken";
        symbol = "SIMP";
        decimals = 18;

        totalSupply = _initialSupply * 10 ** decimals;
        _balances[msg.sender] = totalSupply;

        emit Transfer(address(0x0), msg.sender, totalSupply);
    }

    function balanceOf(address _owner) public view returns (uint256 balance) {
        return _balances[_owner];
    }

    function transfer(address _to, uint256 _value) public returns (bool success) {
        address _from = msg.sender;
        _transfer(_from, _to, _value);
        return true;
    }

    function approve(address _spender, uint256 _value) public returns (bool success) {
        address _owner = msg.sender;
        _approve(_owner, _spender, _value);
        return true;
    }

    function allowance(address _owner, address _spender) public view returns (uint256 remaining) {
        return _allowances[_owner][_spender];
    }

    function transferFrom(address _from, address _to, uint256 _value) public returns (bool success) {
        address _spender = msg.sender;

        _spendAllowance(_from, _spender, _value);
        _transfer(_from, _to, _value);

        return true;
    }

    function _transfer(address _from, address _to, uint256 _value) internal {
        require(_from != address(0x0), "ERC20: transfer from zero address");
        require(_to != address(0x0), "ERC20: transfer to zero address");

        uint256 fromBalance = balanceOf(_from);
        require(fromBalance >= _value, "Not enough funds");
        unchecked {
            _balances[_from] = fromBalance - _value;
            _balances[_to] += _value;
        }

        emit Transfer(_from, _to, _value);
    }

    function _approve(address _owner, address _spender, uint256 _value) internal {
        require(_owner != address(0x0), "ERC20: approve from zero address");
        require(_spender != address(0x0), "ERC20: approve to zero address");

        _allowances[_owner][_spender] = _value;
        emit Approval(_owner, _spender, _value);
    }

    function _spendAllowance(address _owner, address _spender, uint256 _value) internal {
        uint256 currentAllowance = allowance(_owner, _spender);

        // Unlimited allowance check
        if (currentAllowance != type(uint256).max) {
            require(currentAllowance >= _value, "Not enough allowance");
            unchecked {
                _approve(_owner, _spender, currentAllowance - _value);
            }
        }
    }
}
