const hre = require("hardhat");

async function main() {
  console.log("Deploying DocumentVerification contract to Sepolia...");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const DocumentVerification = await hre.ethers.getContractFactory("DocumentVerification");
  const documentVerification = await DocumentVerification.deploy();

  await documentVerification.deployed();

  console.log("DocumentVerification deployed to:", documentVerification.address);
  console.log("Transaction hash:", documentVerification.deployTransaction.hash);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  }); 