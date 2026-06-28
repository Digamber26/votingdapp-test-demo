#!/bin/bash
set -e

echo "=== FlipBet Contract Deployment ==="
echo ""

NETWORK="${1:-testnet}"
SOURCE_ACCOUNT="${2:-dev}"

echo "Network: $NETWORK"
echo "Source Account: $SOURCE_ACCOUNT"
echo ""

# Build the contract
echo "Building contract..."
cd "$(dirname "$0")/../contract"
stellar contract build
echo "Build complete!"
echo ""

# Check if source account exists
if ! stellar keys ls 2>/dev/null | grep -q "$SOURCE_ACCOUNT"; then
    echo "Generating key $SOURCE_ACCOUNT..."
    stellar keys generate "$SOURCE_ACCOUNT" --network "$NETWORK" --fund
    echo "Key generated and funded!"
else
    echo "Using existing key: $SOURCE_ACCOUNT"
fi
echo ""

# Deploy
echo "Deploying to $NETWORK..."
CONTRACT_ID=$(stellar contract deploy \
    --wasm target/wasm32v1-none/release/hello_world.wasm \
    --source-account "$SOURCE_ACCOUNT" \
    --network "$NETWORK")

echo ""
echo "=== Deployment Successful! ==="
echo "Contract ID: $CONTRACT_ID"
echo ""
echo "Add this to your .env.local:"
echo "  NEXT_PUBLIC_CONTRACT_ADDRESS=$CONTRACT_ID"
echo ""

# For a test token, use the USDC test token on testnet:
echo "For testing, you can use these testnet tokens:"
echo "  NEXT_PUBLIC_TOKEN_ADDRESS=CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2Q2YQQKJH3BAMVGK2V"
echo ""
echo "Or deploy your own token with:"
echo "  stellar contract asset deploy --asset native --source-account $SOURCE_ACCOUNT --network $NETWORK"
echo ""
