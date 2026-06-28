"use client";

import { Client, networks } from "contract";
import { isConnected, signTransaction, getAddress } from "@stellar/freighter-api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useWalletStore } from "@/store/wallet";
import { useTransactionStore } from "@/store/transactions";
import type { Bet, PlayerStats } from "@/types";

const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL || "https://soroban-testnet.stellar.org";
const NETWORK_PASSPHRASE = process.env.NEXT_PUBLIC_NETWORK_PASSPHRASE || "Test SDF Network ; September 2015";
const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "";
const network = networks.testnet;

async function getClient() {
  const connected = await isConnected();
  const { address: publicKey } = connected.isConnected ? await getAddress() : { address: "" };

  return new Client({
    ...network,
    rpcUrl: RPC_URL,
    publicKey,
    async signTransaction(tx: string) {
      const result = await signTransaction(tx, {
        networkPassphrase: NETWORK_PASSPHRASE,
      });
      return result;
    },
  });
}

// --- Convert generated types to app types ---
function betFromGenerated(generatedBet: any): Bet {
  return {
    id: generatedBet.id.toString(),
    player: generatedBet.player.toString(),
    choice: generatedBet.choice as boolean,
    won: generatedBet.won as boolean,
    amount: generatedBet.amount.toString(),
    payout: generatedBet.payout.toString(),
    timestamp: generatedBet.timestamp.toString(),
  };
}

function statsFromGenerated(generated: any): PlayerStats {
  return {
    wins: Number(generated.wins),
    losses: Number(generated.losses),
    streak: Number(generated.streak),
    total_bets: Number(generated.total_bets),
  };
}

// --- React Hooks ---

export function useContractBalance(address: string | null, tokenAddress: string) {
  return useQuery({
    queryKey: ["contract-balance", address, tokenAddress],
    queryFn: async () => {
      if (!address) return "0";
      const client = await getClient();
      const tx = await client.get_balance({ player: address, token: tokenAddress });
      return tx.result.toString();
    },
    enabled: !!address && !!CONTRACT_ADDRESS,
    refetchInterval: 5000,
  });
}

export function usePlayerStats(address: string | null) {
  return useQuery({
    queryKey: ["player-stats", address],
    queryFn: async () => {
      if (!address) throw new Error("No address");
      const client = await getClient();
      const tx = await client.get_player_stats({ player: address });
      return statsFromGenerated(tx.result);
    },
    enabled: !!address && !!CONTRACT_ADDRESS,
    refetchInterval: 5000,
  });
}

export function useBetHistory(address: string | null, limit: number = 10) {
  return useQuery({
    queryKey: ["bet-history", address],
    queryFn: async () => {
      if (!address) return [];
      const client = await getClient();
      const countTx = await client.get_bet_count({ player: address });
      const count = Number(countTx.result);

      const bets: Bet[] = [];
      const start = count > limit ? count - limit : 0;
      for (let i = start; i < count; i++) {
        const betTx = await client.get_bet({ player: address, index: i });
        bets.push(betFromGenerated(betTx.result));
      }
      return bets.reverse();
    },
    enabled: !!address && !!CONTRACT_ADDRESS,
    refetchInterval: 5000,
  });
}

export function useTotalBets() {
  return useQuery({
    queryKey: ["total-bets"],
    queryFn: async () => {
      const client = await getClient();
      const tx = await client.get_total_bets();
      return tx.result.toString();
    },
    enabled: !!CONTRACT_ADDRESS,
    refetchInterval: 10000,
  });
}

export function useDeposit() {
  const queryClient = useQueryClient();
  const addTx = useTransactionStore((s) => s.addTransaction);
  const updateTx = useTransactionStore((s) => s.updateTransaction);

  return useMutation({
    mutationFn: async ({
      tokenAddress,
      amount,
    }: {
      tokenAddress: string;
      amount: string;
    }) => {
      const client = await getClient();
      const tx = await client.deposit({
        from: useWalletStore.getState().address!,
        token: tokenAddress,
        amount: BigInt(amount),
      });

      const result = await tx.signAndSend();
      const hash = result?.sendTransactionResponse?.hash || "unknown";
      addTx({
        hash,
        status: "pending",
        type: "deposit",
        timestamp: Date.now(),
        amount,
      });
      return hash;
    },
    onSuccess: (hash) => {
      updateTx(hash, { status: "success" });
      queryClient.invalidateQueries({ queryKey: ["contract-balance"] });
    },
    onError: (err: Error) => {
      console.error("Deposit failed:", err);
    },
  });
}

export function useFlip() {
  const queryClient = useQueryClient();
  const addTx = useTransactionStore((s) => s.addTransaction);
  const updateTx = useTransactionStore((s) => s.updateTransaction);

  return useMutation({
    mutationFn: async ({
      tokenAddress,
      amount,
      choice,
    }: {
      tokenAddress: string;
      amount: string;
      choice: boolean;
    }) => {
      const client = await getClient();
      const tx = await client.flip({
        player: useWalletStore.getState().address!,
        token: tokenAddress,
        amount: BigInt(amount),
        choice,
      });

      const result = await tx.signAndSend();
      const hash = result?.sendTransactionResponse?.hash || "unknown";
      addTx({
        hash,
        status: "pending",
        type: "flip",
        timestamp: Date.now(),
        amount,
      });
      return hash;
    },
    onSuccess: (hash) => {
      updateTx(hash, { status: "success" });
      queryClient.invalidateQueries({
        queryKey: ["contract-balance", "player-stats", "bet-history", "total-bets"],
      });
    },
    onError: (err: Error) => {
      console.error("Flip failed:", err);
    },
  });
}

export function useWithdraw() {
  const queryClient = useQueryClient();
  const addTx = useTransactionStore((s) => s.addTransaction);
  const updateTx = useTransactionStore((s) => s.updateTransaction);

  return useMutation({
    mutationFn: async ({
      tokenAddress,
      amount,
    }: {
      tokenAddress: string;
      amount: string;
    }) => {
      const client = await getClient();
      const tx = await client.withdraw({
        to: useWalletStore.getState().address!,
        token: tokenAddress,
        amount: BigInt(amount),
      });

      const result = await tx.signAndSend();
      const hash = result?.sendTransactionResponse?.hash || "unknown";
      addTx({
        hash,
        status: "pending",
        type: "withdraw",
        timestamp: Date.now(),
        amount,
      });
      return hash;
    },
    onSuccess: (hash) => {
      updateTx(hash, { status: "success" });
      queryClient.invalidateQueries({
        queryKey: ["contract-balance", "player-stats"],
      });
    },
    onError: (err: Error) => {
      console.error("Withdraw failed:", err);
    },
  });
}

export { CONTRACT_ADDRESS, RPC_URL, NETWORK_PASSPHRASE };
