
import { expect } from "chai";
import hre from "hardhat";

const { ethers } = await hre.network.create();

describe("TicketSale", function () {
  const ticketPrice = ethers.parseEther("0.01");
  const maxTickets = 2n;

  async function deployTicketSale() {
    const [owner, buyer, other] = await ethers.getSigners();

    const ticketSale = await ethers.deployContract("TicketSale", [
      ticketPrice,
      maxTickets
    ]);

    await ticketSale.waitForDeployment();

    return { ticketSale, owner, buyer, other };
  }

  it("should set the correct ticket price and maximum", async function () {
    const { ticketSale } = await deployTicketSale();

    expect(await ticketSale.ticketPrice()).to.equal(ticketPrice);
    expect(await ticketSale.maxTickets()).to.equal(maxTickets);
  });

  it("should allow a buyer to purchase a ticket", async function () {
    const { ticketSale, buyer } = await deployTicketSale();

    await expect(
      ticketSale.connect(buyer).buy({ value: ticketPrice })
    )
      .to.emit(ticketSale, "TicketPurchased")
      .withArgs(buyer.address, 1n, ticketPrice);

    expect(await ticketSale.ticketsSold()).to.equal(1n);
    expect(await ticketSale.ticketsBought(buyer.address)).to.equal(1n);
  });

  it("should allow multiple purchases until sold out", async function () {
    const { ticketSale, buyer, other } = await deployTicketSale();

    await ticketSale.connect(buyer).buy({ value: ticketPrice });
    await ticketSale.connect(other).buy({ value: ticketPrice });

    expect(await ticketSale.ticketsSold()).to.equal(2n);
  });

  it("should reject payment with the wrong amount", async function () {
    const { ticketSale, buyer } = await deployTicketSale();

    await expect(
      ticketSale.connect(buyer).buy({
        value: ethers.parseEther("0.005")
      })
    )
      .to.be.revertedWithCustomError(ticketSale, "IncorrectAmount")
      .withArgs(ticketPrice, ethers.parseEther("0.005"));
  });

  it("should reject purchases when tickets are sold out", async function () {
    const { ticketSale, buyer, other, owner } =
      await deployTicketSale();

    await ticketSale.connect(buyer).buy({ value: ticketPrice });
    await ticketSale.connect(other).buy({ value: ticketPrice });

    await expect(
      ticketSale.connect(owner).buy({ value: ticketPrice })
    ).to.be.revertedWithCustomError(ticketSale, "SoldOut");
  });
});
