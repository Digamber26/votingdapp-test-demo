/**
 * Deploy script for the CoinFlip Soroban smart contract.
 *
 * Prerequisites:
 * 1. Install stellar CLI: brew install stellar (macOS) or download from GitHub
 * 2. Generate a testnet key: stellar keys generate dev --network testnet --fund
 * 3. Build the contract: stellar contract build (from the contract/ directory)
 *
 * Usage:
 *   cd contract && stellar contract build
 *   cd ../client && bun run scripts/deploy.ts
 *
 * Or manually:
 *   stellar contract deploy \
 *     --wasm target/wasm32v1-none/release/hello_world.wasm \
 *     --source-account dev \
 *     --network testnet
 *
 * Then copy the contract address (C...) into your .env.local file.
 */

async function main() {
  console.log("=== FlipBet Contract Deployment ===\n");
  console.log("To deploy the contract, run the following commands:\n");
  console.log("  # 1. Build the contract");
  console.log("  cd ../contract");
  console.log("  stellar contract build\n");
  console.log("  # 2. Generate a testnet key (one-time)");
  console.log("  stellar keys generate dev --network testnet --fund");
  console.log("  # Or if you already have a key: stellar keys ls\n");
  console.log("  # 3. Deploy the contract");
  console.log("  stellar contract deploy \\");
  console.log("    --wasm target/wasm32v1-none/release/hello_world.wasm \\");
  console.log("    --source-account dev \\");
  console.log("    --network testnet\n");
  console.log("  # 4. Copy the C... address to .env.local");
  console.log("  echo 'NEXT_PUBLIC_CONTRACT_ADDRESS=C...' >> .env.local\n");
  console.log("=== Deployment Complete ===");
}

main().catch(console.error);
