import { Navbar } from "@/components/Navbar";
import { CoinFlipGame } from "@/components/CoinFlipGame";
import { ActivityFeed } from "@/components/ActivityFeed";
import { TransactionHistory } from "@/components/TransactionHistory";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1 container mx-auto max-w-6xl px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold tracking-tight">FlipBet</h1>
          <p className="mt-2 text-muted-foreground max-w-2xl mx-auto">
            A provably fair coin-flip game on Stellar testnet. Deposit tokens,
            choose heads or tails, and earn streak bonuses on consecutive wins.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Game - 2/3 width on large screens */}
          <div className="lg:col-span-2">
            <CoinFlipGame />
          </div>

          {/* Sidebar - 1/3 width on large screens */}
          <div className="space-y-6">
            <ActivityFeed />
            <TransactionHistory />
          </div>
        </div>
      </main>
      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        <p>Built on Stellar Testnet • Soroban Smart Contract</p>
      </footer>
    </>
  );
}
