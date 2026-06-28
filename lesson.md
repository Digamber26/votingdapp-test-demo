# FlipBet - Development Lessons

## Project Structure
- Smart contract: `contract/contracts/contract/src/lib.rs`
- Contract tests: `contract/contracts/contract/src/test.rs`
- Frontend: `client/` (Next.js 15 + TypeScript + Tailwind)
- Deploy script: `scripts/deploy.sh`

## Contract State
- **CoinFlip** contract with deposit/flip/withdraw
- Streak bonus: 5% per consecutive win, capped at 50%
- Provably fair using `env.prng()` 
- Events emitted on each flip for real-time tracking
- All 10 tests pass

## Frontend State
- Wallet connection via Freighter
- TanStack Query for data fetching with auto-refresh
- Zustand stores for wallet + transactions
- shadcn/ui components (Card, Button, Badge, DropdownMenu, etc.)
- Sonner toasts for notifications
- ActivityFeed polls blockchain events

## Build Status
- Contract: `cargo test` passes (10/10 tests)
- Frontend: `bun run build` succeeds

## Contract Address
- Not yet deployed
- Deployment: `scripts/deploy.sh` or manual `stellar contract deploy`

## Key SDK Versions
- soroban-sdk: 25 (workspace dep)
- @stellar/stellar-sdk: 16
- @stellar/freighter-api: 6
- Next.js: 16.2.6

## Important Patterns Used
- `env.prng().gen::<u64>() % 2 == 0` for coin flip randomness
- `token::StellarAssetClient` for minting in tests
- `env.register_stellar_asset_contract_v2(admin)` for test token creation
- `Vec::push_back()` (NOT `push()`)
- `Map::get(key)` takes owned keys, NOT references
- `String::from_str(&env, "x")` (NOT `String::from`)
- `Symbol::new(&env, "x")` (NOT `Symbol::from`)
- Storage uses `&` references, Map uses owned values
