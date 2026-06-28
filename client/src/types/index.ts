export interface Bet {
  id: string;
  player: string;
  choice: boolean;
  won: boolean;
  amount: string;
  payout: string;
  timestamp: string;
  txHash?: string;
}

export interface PlayerStats {
  wins: number;
  losses: number;
  streak: number;
  total_bets: number;
}

export interface ContractEvent {
  type: string;
  player: string;
  won: boolean;
  amount: string;
  payout: string;
  betId: string;
  timestamp: number;
  txHash: string;
}

export interface Transaction {
  hash: string;
  status: "pending" | "success" | "failed";
  type: "deposit" | "flip" | "withdraw";
  timestamp: number;
  amount?: string;
  error?: string;
}
