
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract ProduceLog {
    address public owner;

    struct Delivery {
        address farmer;
        uint256 kg;
        string grade;
        uint256 timestamp;
    }

    address[] public approvedCollectors;
    mapping(address => bool) public isCollector;

    Delivery[] public deliveries;

    event CollectorApproved(address indexed collector);

    event DeliveryLogged(
        uint256 indexed deliveryId,
        address indexed farmer,
        address indexed collector,
        uint256 kg,
        string grade,
        uint256 timestamp
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    modifier onlyCollector() {
        require(isCollector[msg.sender], "Not an approved collector");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function approveCollector(address collector) external onlyOwner {
        require(collector != address(0), "Invalid collector");
        require(!isCollector[collector], "Already approved");

        isCollector[collector] = true;
        approvedCollectors.push(collector);

        emit CollectorApproved(collector);
    }

    function addDelivery(
        address farmer,
        uint256 kg,
        string calldata grade
    ) external onlyCollector {
        require(farmer != address(0), "Invalid farmer");
        require(kg > 0, "Weight must be greater than zero");
        require(bytes(grade).length > 0, "Grade is required");

        deliveries.push(
            Delivery({
                farmer: farmer,
                kg: kg,
                grade: grade,
                timestamp: block.timestamp
            })
        );

        uint256 deliveryId = deliveries.length - 1;

        emit DeliveryLogged(
            deliveryId,
            farmer,
            msg.sender,
            kg,
            grade,
            block.timestamp
        );
    }

    function getDeliveryCount() external view returns (uint256) {
        return deliveries.length;
    }

    function getDelivery(uint256 index)
        external
        view
        returns (Delivery memory)
    {
        return deliveries[index];
    }
}
