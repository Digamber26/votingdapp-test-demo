# FlipBet - Provably Fair Coin Flip on Stellar

A provably fair coin-flip game built on the Stellar network using Soroban smart contracts. Players deposit tokens, place bets on heads or tails, and earn streak bonuses for consecutive wins.

## Features

- **🪙 Coin Flip Game** - Choose heads or tails with fair on-chain randomness
- **💰 Token Deposits** - Deposit and withdraw tokens from the contract
- **🔥 Streak Bonuses** - Earn up to 50% bonus on consecutive wins
- **📊 Player Stats** - Track wins, losses, and streaks
- **📜 Bet History** - View your past bets and results
- **⚡ Real-Time Updates** - Live event feed using blockchain event polling
- **🔗 Wallet Integration** - Connect with Freighter wallet
- **🌙 Dark Mode** - Automatic dark/light theme support

## Tech Stack

- **Smart Contract**: Rust + Soroban SDK v25
- **Frontend**: Next.js 15, TypeScript, Tailwind CSS
- **State Management**: TanStack Query, Zustand
- **Wallet**: StellarWalletsKit / Freighter API
- **Blockchain**: Soroban (Stellar testnet)
- **UI**: shadcn/ui components, Radix UI primitives
- **Notifications**: Sonner toast

## Project Structure

```
├── client/                     # Next.js frontend
│   ├── src/
│   │   ├── app/               # Pages and layout
│   │   ├── components/        # React components
│   │   │   └── ui/           # shadcn/ui primitives
│   │   ├── hooks/            # Custom React hooks
│   │   ├── lib/              # Utilities
│   │   ├── store/            # Zustand stores
│   │   └── types/            # TypeScript types
│   ├── scripts/              # Deployment scripts
│   └── .env.example          # Environment variables template
├── contract/                  # Soroban smart contract
│   ├── contracts/contract/
│   │   └── src/
│   │       ├── lib.rs        # Contract implementation
│   │       └── test.rs       # Contract tests
│   └── Cargo.toml            # Workspace config
└── README.md
```

## Setup

### Prerequisites

- Node.js 18+
- Rust toolchain (`rustup target add wasm32v1-none`)
- Stellar CLI (`stellar`)
- Freighter browser wallet extension

### Environment Variables

Copy `client/.env.example` to `client/.env.local`:

```bash
cp client/.env.example client/.env.local
```

Fill in the values:
```
NEXT_PUBLIC_RPC_URL=https://soroban-testnet.stellar.org
NEXT_PUBLIC_NETWORK_PASSPHRASE=Test SDF Network ; September 2015
NEXT_PUBLIC_CONTRACT_ADDRESS=C...    # <-- Your deployed contract address
NEXT_PUBLIC_TOKEN_ADDRESS=C...       # <-- Token address (use a test token)
```

# CONTRACT_ADDRESS_HERE
# TRANSACTION_HASH_HERE

### Wallet Setup

1. Install [Freighter Wallet](https://freighter.app/) browser extension
2. Create a new wallet or import existing
3. Switch to Stellar testnet
4. Fund your wallet using the [Stellar testnet faucet](https://laboratory.stellar.org/#account-creator?network=test)

### Contract Deployment

```bash
# From the contract directory
cd contract

# Build the contract
stellar contract build

# Generate a testnet key (one-time)
stellar keys generate dev --network testnet --fund

# Deploy the contract
stellar contract deploy \
  --wasm target/wasm32v1-none/release/hello_world.wasm \
  --source-account dev \
  --network testnet

# Copy the returned contract address (C...)
```

### Local Development

```bash
# Install dependencies
cd client
bun install

# Start the dev server
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Smart Contract

### Functions

| Function | Type | Description |
|---|---|---|
| `deposit(from, token, amount)` | Write | Deposit tokens into the contract |
| `flip(player, token, amount, choice)` | Write | Place a bet (true=heads, false=tails) |
| `withdraw(to, token, amount)` | Write | Withdraw tokens from the contract |
| `get_balance(player, token)` | Read | Get player's deposited balance |
| `get_player_stats(player)` | Read | Get player's win/loss/streak stats |
| `get_bet(player, index)` | Read | Get a specific bet by index |
| `get_bet_count(player)` | Read | Get total bet count for a player |
| `get_total_bets()` | Read | Get global total bet count |

### Streak Bonus System

- **5% bonus** per consecutive win
- **Capped at 50%** (reached after 10 consecutive wins)
- Bonus is applied to the standard 2x payout
- Example: 3-win streak = 2x + 15% bonus = 2.15x payout

### Provable Fairness

The coin flip outcome is determined using the Stellar network's PRNG (`env.prng()`), which is seeded from blockchain state and is deterministic for a given ledger. This ensures:

- **Fair**: No party can predict or manipulate the outcome
- **Verifiable**: The randomness source is the blockchain itself
- **Transparent**: Contract code is open source and auditable

## Vercel Deployment

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

1. Push your repository to GitHub
2. Import the project in Vercel
3. Set the environment variables
4. Deploy!

## Testing

```bash
# Run contract tests
cd contract && cargo test

# Run frontend build check
cd client && bun run build
```

## License

MIT
