
import { expect } from "chai";
import hre from "hardhat";

const { ethers } = await hre.network.create();

describe("SavingsGroup", function () {
  async function deploySavingsGroup() {
    const [owner, member, other] = await ethers.getSigners();

    const savings = await ethers.deployContract("SavingsGroup");
    await savings.waitForDeployment();

    return { savings, owner, member, other };
  }

  it("should set the deployer as owner", async function () {
    const { savings, owner } = await deploySavingsGroup();

    expect(await savings.owner()).to.equal(owner.address);
  });

  it("should allow owner to add a member", async function () {
    const { savings, member } = await deploySavingsGroup();

    await expect(savings.addMember(member.address))
      .to.emit(savings, "MemberAdded")
      .withArgs(member.address);

    expect(await savings.isMember(member.address)).to.equal(true);
  });

  it("should reject adding a member by a non-owner", async function () {
    const { savings, member, other } = await deploySavingsGroup();

    await expect(
      savings.connect(member).addMember(other.address)
    ).to.be.revertedWith("Only owner can add members");
  });

  it("should allow a member to deposit Ether", async function () {
    const { savings, member } = await deploySavingsGroup();

    await savings.addMember(member.address);

    const amount = ethers.parseEther("1");

    await expect(
      savings.connect(member).deposit({ value: amount })
    )
      .to.emit(savings, "DepositMade")
      .withArgs(member.address, amount);

    expect(await savings.balanceOf(member.address)).to.equal(amount);
  });

  it("should reject deposits from non-members", async function () {
    const { savings, other } = await deploySavingsGroup();

    await expect(
      savings.connect(other).deposit({
        value: ethers.parseEther("1")
      })
    ).to.be.revertedWith("Not an approved member");
  });

  it("should reject a zero-value deposit", async function () {
    const { savings, member } = await deploySavingsGroup();

    await savings.addMember(member.address);

    await expect(
      savings.connect(member).deposit({ value: 0 })
    ).to.be.revertedWith("Deposit must be greater than zero");
  });
});
