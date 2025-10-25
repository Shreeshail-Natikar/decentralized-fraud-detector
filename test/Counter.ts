import { expect } from "chai";
import hre from "hardhat";

describe("Counter", function () {
  it("Should emit the Increment event when calling the inc() function", async function () {
    const Counter = await hre.ethers.getContractFactory("Counter");
    const counter = await Counter.deploy();
    
    await expect(counter.inc())
      .to.emit(counter, "Increment")
      .withArgs(1);
  });

  it("Should increment by the specified amount", async function () {
    const Counter = await hre.ethers.getContractFactory("Counter");
    const counter = await Counter.deploy();
    
    const initialValue = await counter.x();
    await counter.incBy(5);
    
    expect(await counter.x()).to.equal(initialValue + 5n);
  });

  it("Should revert when incBy is called with 0", async function () {
    const Counter = await hre.ethers.getContractFactory("Counter");
    const counter = await Counter.deploy();
    
    await expect(counter.incBy(0))
      .to.be.revertedWith("incBy: increment should be positive");
  });

  it("Should track multiple increments correctly", async function () {
    const Counter = await hre.ethers.getContractFactory("Counter");
    const counter = await Counter.deploy();
    
    await counter.inc();
    await counter.incBy(3);
    await counter.incBy(7);
    
    expect(await counter.x()).to.equal(11n);
  });
});
