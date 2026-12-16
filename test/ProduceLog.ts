
import { expect } from "chai";
import hre from "hardhat";

const { ethers } = await hre.network.create();

describe("ProduceLog", function () {
  async function deployProduceLog() {
    const [owner, collector, farmer, other] =
      await ethers.getSigners();

    const produceLog = await ethers.deployContract("ProduceLog");
    await produceLog.waitForDeployment();

    return { produceLog, owner, collector, farmer, other };
  }

  it("should set the deployer as owner", async function () {
    const { produceLog, owner } = await deployProduceLog();

    expect(await produceLog.owner()).to.equal(owner.address);
  });

  it("should allow owner to approve a collector", async function () {
    const { produceLog, collector } = await deployProduceLog();

    await expect(produceLog.approveCollector(collector.address))
      .to.emit(produceLog, "CollectorApproved")
      .withArgs(collector.address);

    expect(await produceLog.isCollector(collector.address)).to.equal(true);
  });

  it("should reject collector approval by non-owner", async function () {
    const { produceLog, collector, other } = await deployProduceLog();

    await expect(
      produceLog.connect(collector).approveCollector(other.address)
    ).to.be.revertedWith("Only owner");
  });

  it("should allow approved collector to log a delivery", async function () {
    const { produceLog, collector, farmer } = await deployProduceLog();

    await produceLog.approveCollector(collector.address);

    await expect(
      produceLog.connect(collector).addDelivery(
        farmer.address,
        1200,
        "Grade A"
      )
    ).to.emit(produceLog, "DeliveryLogged");

    expect(await produceLog.getDeliveryCount()).to.equal(1);

    const delivery = await produceLog.getDelivery(0);

    expect(delivery.farmer).to.equal(farmer.address);
    expect(delivery.kg).to.equal(1200n);
    expect(delivery.grade).to.equal("Grade A");
  });

  it("should reject delivery from an unapproved collector", async function () {
    const { produceLog, farmer, other } = await deployProduceLog();

    await expect(
      produceLog.connect(other).addDelivery(
        farmer.address,
        1200,
        "Grade A"
      )
    ).to.be.revertedWith("Not an approved collector");
  });

  it("should reject a delivery with zero kilograms", async function () {
    const { produceLog, collector, farmer } = await deployProduceLog();

    await produceLog.approveCollector(collector.address);

    await expect(
      produceLog.connect(collector).addDelivery(
        farmer.address,
        0,
        "Grade A"
      )
    ).to.be.revertedWith("Weight must be greater than zero");
  });

  it("should reject an empty grade", async function () {
    const { produceLog, collector, farmer } = await deployProduceLog();

    await produceLog.approveCollector(collector.address);

    await expect(
      produceLog.connect(collector).addDelivery(
        farmer.address,
        1200,
        ""
      )
    ).to.be.revertedWith("Grade is required");
  });
});
