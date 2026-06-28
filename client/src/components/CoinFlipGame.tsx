"use client";

import { useState, useCallback } from "react";
import { useWallet } from "@/hooks/useWallet";
import { useContractBalance, useFlip, useDeposit, useWithdraw, usePlayerStats, useBetHistory } from "@/hooks/useContract";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Coins, TrendingUp, Trophy, ArrowDown, ArrowUp } from "lucide-react";

const TOKEN_ADDRESS = process.env.NEXT_PUBLIC_TOKEN_ADDRESS || "";
const DEFAULT_BET = "10";

export function CoinFlipGame() {
  const { address, connected } = useWallet();
  const { data: balance, isLoading: balanceLoading } = useContractBalance(address, TOKEN_ADDRESS);
  const { data: stats, isLoading: statsLoading } = usePlayerStats(address);
  const { data: bets, isLoading: betsLoading } = useBetHistory(address, 5);
  const deposit = useDeposit();
  const flip = useFlip();
  const withdraw = useWithdraw();

  const [betAmount, setBetAmount] = useState(DEFAULT_BET);
  const [isFlipping, setIsFlipping] = useState(false);
  const [lastResult, setLastResult] = useState<{ won: boolean; payout: string } | null>(null);
  const [depositAmount, setDepositAmount] = useState("100");

  const handleFlip = useCallback(async (choice: boolean) => {
    if (!connected || !address) {
      toast.error("Please connect your wallet first");
      return;
    }
    setIsFlipping(true);
    setLastResult(null);
    try {
      await flip.mutateAsync({
        tokenAddress: TOKEN_ADDRESS,
        amount: betAmount,
        choice,
      });
      toast.success(`Bet placed! You chose ${choice ? "Heads" : "Tails"}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Flip failed";
      toast.error(msg);
    } finally {
      setIsFlipping(false);
    }
  }, [connected, address, betAmount, flip]);

  const handleDeposit = useCallback(async () => {
    if (!connected || !address) {
      toast.error("Please connect your wallet first");
      return;
    }
    try {
      await deposit.mutateAsync({
        tokenAddress: TOKEN_ADDRESS,
        amount: depositAmount,
      });
      toast.success(`Deposited ${depositAmount} tokens`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Deposit failed";
      toast.error(msg);
    }
  }, [connected, address, depositAmount, deposit]);

  const handleWithdraw = useCallback(async () => {
    if (!connected || !address) {
      toast.error("Please connect your wallet first");
      return;
    }
    if (!balance || balance === "0") {
      toast.error("No balance to withdraw");
      return;
    }
    try {
      await withdraw.mutateAsync({
        tokenAddress: TOKEN_ADDRESS,
        amount: balance,
      });
      toast.success(`Withdrew ${balance} tokens`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Withdraw failed";
      toast.error(msg);
    }
  }, [connected, address, balance, withdraw]);

  const presetAmounts = [10, 25, 50, 100];

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Coins className="h-4 w-4" /> Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            {balanceLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold">{balance || "0"}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Trophy className="h-4 w-4" /> Record
            </CardTitle>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold">
                {stats?.wins || 0}
                <span className="text-muted-foreground text-lg">W</span> / {stats?.losses || 0}
                <span className="text-muted-foreground text-lg">L</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4" /> Streak
            </CardTitle>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold">
                {stats?.streak || 0}
                {stats && stats.streak > 0 && (
                  <Badge variant="success" className="ml-2">
                    +{Math.min(stats.streak * 5, 50)}%
                  </Badge>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Main Game Area */}
      <Card className="border-2">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Coin Flip</CardTitle>
          <CardDescription>Choose Heads or Tails. Win 2x + streak bonus!</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Bet Amount */}
          <div className="space-y-3">
            <label className="text-sm font-medium">Bet Amount</label>
            <div className="flex gap-2 flex-wrap">
              {presetAmounts.map((amt) => (
                <Button
                  key={amt}
                  variant={betAmount === amt.toString() ? "default" : "outline"}
                  size="sm"
                  onClick={() => setBetAmount(amt.toString())}
                >
                  {amt}
                </Button>
              ))}
            </div>
          </div>

          {/* Coin Display */}
          <div className="flex justify-center py-8">
            <div className={`relative w-32 h-32 rounded-full border-4 ${
              isFlipping ? "coin-flipping border-primary" : lastResult?.won ? "border-success" : "border-border"
            } flex items-center justify-center bg-secondary`}>
              {isFlipping ? (
                <span className="text-4xl">🪙</span>
              ) : lastResult ? (
                <span className="text-4xl">{lastResult.won ? "🎉" : "😞"}</span>
              ) : (
                <span className="text-4xl">🪙</span>
              )}
            </div>
          </div>

          {/* Streak Bonus Info */}
          <div className="text-center text-sm text-muted-foreground">
            {stats && stats.streak > 0 ? (
              <span>Current streak: {stats.streak} (bonus: {Math.min(stats.streak * 5, 50)}%)</span>
            ) : (
              <span>Place a bet to start your streak!</span>
            )}
          </div>

          {/* Choose Button */}
          <div className="flex justify-center gap-4">
            <Button
              size="lg"
              variant="outline"
              className="w-32 text-lg"
              disabled={isFlipping || deposit.isPending || !connected}
              onClick={() => handleFlip(true)}
            >
              <ArrowUp className="h-5 w-5 mr-2" />
              Heads
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="w-32 text-lg"
              disabled={isFlipping || deposit.isPending || !connected}
              onClick={() => handleFlip(false)}
            >
              <ArrowDown className="h-5 w-5 mr-2" />
              Tails
            </Button>
          </div>

          <Separator />

          {/* Deposit / Withdraw */}
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1 space-y-2">
              <label className="text-sm font-medium">Deposit Amount</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm"
                  min="1"
                />
                <Button
                  variant="secondary"
                  onClick={handleDeposit}
                  disabled={deposit.isPending || !connected}
                >
                  {deposit.isPending ? "..." : "Deposit"}
                </Button>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={handleWithdraw}
              disabled={withdraw.isPending || !connected}
              className="w-full sm:w-auto"
            >
              {withdraw.isPending ? "..." : "Withdraw All"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Bets */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Bets</CardTitle>
        </CardHeader>
        <CardContent>
          {betsLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : !bets || bets.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No bets placed yet</p>
              <p className="text-sm">Deposit tokens and flip to get started!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {bets.map((bet) => (
                <div
                  key={bet.id}
                  className="flex items-center justify-between p-3 rounded-lg border bg-card"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{bet.choice ? "🦅" : "🐍"}</span>
                    <div>
                      <p className="text-sm font-medium">
                        Bet {bet.amount}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        #{bet.id} • {new Date(Number(bet.timestamp) * 1000).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <Badge variant={bet.won ? "success" : "destructive"}>
                    {bet.won ? `+${bet.payout}` : `-${bet.amount}`}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
