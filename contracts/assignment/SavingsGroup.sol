
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract SavingsGroup {
    address public owner;

    mapping(address => bool) public isMember;
    mapping(address => uint256) private balances;

    event MemberAdded(address indexed member);
    event DepositMade(address indexed member, uint256 amount);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can add members");
        _;
    }

    modifier onlyMember() {
        require(isMember[msg.sender], "Not an approved member");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function addMember(address member) external onlyOwner {
        require(member != address(0), "Invalid member address");
        require(!isMember[member], "Already a member");

        isMember[member] = true;
        emit MemberAdded(member);
    }

    function deposit() external payable onlyMember {
        require(msg.value > 0, "Deposit must be greater than zero");

        balances[msg.sender] += msg.value;

        emit DepositMade(msg.sender, msg.value);
    }

    function balanceOf(address member) external view returns (uint256) {
        return balances[member];
    }
}
