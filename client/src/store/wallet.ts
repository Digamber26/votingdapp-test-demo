import { create } from "zustand";

interface WalletState {
  address: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  network: string;
  balance: string;
  setAddress: (address: string | null) => void;
  setConnected: (connected: boolean) => void;
  setConnecting: (connecting: boolean) => void;
  setNetwork: (network: string) => void;
  setBalance: (balance: string) => void;
  disconnect: () => void;
}

export const useWalletStore = create<WalletState>((set) => ({
  address: null,
  isConnected: false,
  isConnecting: false,
  network: "testnet",
  balance: "0",
  setAddress: (address) => set({ address }),
  setConnected: (isConnected) => set({ isConnected }),
  setConnecting: (isConnecting) => set({ isConnecting }),
  setNetwork: (network) => set({ network }),
  setBalance: (balance) => set({ balance }),
  disconnect: () =>
    set({
      address: null,
      isConnected: false,
      balance: "0",
    }),
}));
