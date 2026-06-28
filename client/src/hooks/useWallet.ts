"use client";

import { useCallback, useEffect, useState } from "react";
import { isConnected, getAddress, signTransaction } from "@stellar/freighter-api";
import { useWalletStore } from "@/store/wallet";

const RPC_URL = "https://soroban-testnet.stellar.org";
const NETWORK_PASSPHRASE = "Test SDF Network ; September 2015";

export function useWallet() {
  const {
    address,
    isConnected: connected,
    isConnecting,
    network,
    balance,
    setAddress,
    setConnected,
    setConnecting,
    setNetwork,
    setBalance,
    disconnect: disconnectStore,
  } = useWalletStore();

  const [error, setError] = useState<string | null>(null);

  const checkConnection = useCallback(async () => {
    try {
      const resp = await isConnected();
      if (resp.isConnected) {
        const { address: addr } = await getAddress();
        setAddress(addr);
        setConnected(true);
        return addr;
      }
      return null;
    } catch {
      return null;
    }
  }, [setAddress, setConnected]);

  const connect = useCallback(async () => {
    setError(null);
    setConnecting(true);
    try {
      const resp = await isConnected();
      if (!resp.isConnected) {
        setError("Freighter not found. Please install Freighter wallet.");
        return;
      }
      const { address: addr } = await getAddress();
      setAddress(addr);
      setConnected(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to connect wallet";
      setError(msg);
    } finally {
      setConnecting(false);
    }
  }, [setAddress, setConnected, setConnecting]);

  const disconnect = useCallback(() => {
    disconnectStore();
    setError(null);
  }, [disconnectStore]);

  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  const signAndSend = useCallback(
    async (txXdr: string): Promise<{ hash: string; signedXdr: string }> => {
      const { signedTxXdr } = await signTransaction(txXdr, {
        networkPassphrase: NETWORK_PASSPHRASE,
      });
      return { hash: "", signedXdr: signedTxXdr };
    },
    []
  );

  return {
    address,
    connected,
    isConnecting,
    network,
    balance,
    error,
    connect,
    disconnect,
    checkConnection,
    signAndSend,
  };
}
