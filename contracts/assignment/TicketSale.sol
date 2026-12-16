
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract TicketSale {
    uint256 public immutable ticketPrice;
    uint256 public immutable maxTickets;

    uint256 public ticketsSold;

    mapping(address => uint256) public ticketsBought;

    error SoldOut();
    error IncorrectAmount(uint256 expected, uint256 received);

    event TicketPurchased(
        address indexed buyer,
        uint256 quantity,
        uint256 amountPaid
    );

    constructor(uint256 _ticketPrice, uint256 _maxTickets) {
        require(_ticketPrice > 0, "Price must be greater than zero");
        require(_maxTickets > 0, "Maximum tickets must be greater than zero");

        ticketPrice = _ticketPrice;
        maxTickets = _maxTickets;
    }

    function buy() external payable {
        if (ticketsSold >= maxTickets) {
            revert SoldOut();
        }

        if (msg.value != ticketPrice) {
            revert IncorrectAmount(ticketPrice, msg.value);
        }

        ticketsSold += 1;
        ticketsBought[msg.sender] += 1;

        emit TicketPurchased(msg.sender, 1, msg.value);
    }
}
