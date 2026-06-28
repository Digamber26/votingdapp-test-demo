"use client";

import { useTransactionStore } from "@/store/transactions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, History } from "lucide-react";

const EXPLORER_URL = "https://stellar.expert/explorer/testnet/tx/";

export function TransactionHistory() {
  const transactions = useTransactionStore((s) => s.transactions);
  const clearTransactions = useTransactionStore((s) => s.clearTransactions);

  const statusVariant = (status: string) => {
    switch (status) {
      case "success": return "success" as const;
      case "failed": return "destructive" as const;
      default: return "warning" as const;
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 text-lg">
            <History className="h-5 w-5" />
            Transactions
          </CardTitle>
          <CardDescription>Your recent contract transactions</CardDescription>
        </div>
        {transactions.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearTransactions}>
            Clear
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No transactions yet</p>
            <p className="text-sm">Transactions will appear here as you interact</p>
          </div>
        ) : (
          <div className="space-y-2">
            {transactions.slice(0, 10).map((tx) => (
              <div
                key={tx.hash}
                className="flex items-center justify-between p-3 rounded-lg border bg-card"
              >
                <div className="flex items-center gap-3">
                  <div>
                    <p className="text-sm font-medium capitalize">{tx.type}</p>
                    <p className="text-xs text-muted-foreground font-mono">
                      {tx.hash.slice(0, 12)}...
                    </p>
                    {tx.amount && (
                      <p className="text-xs text-muted-foreground">Amount: {tx.amount}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={statusVariant(tx.status)}>{tx.status}</Badge>
                  <a
                    href={`${EXPLORER_URL}${tx.hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
