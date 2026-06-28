"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { rpc, scValToNative } from "@stellar/stellar-sdk";
import type { ContractEvent } from "@/types";

const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL || "https://soroban-testnet.stellar.org";
const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "";

export function useContractEvents() {
  const [events, setEvents] = useState<ContractEvent[]>([]);
  const lastLedgerRef = useRef<number>(0);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  const fetchEvents = useCallback(async () => {
    try {
      const server = new rpc.Server(RPC_URL);

      const latestLedger = await server.getLatestLedger();
      const currentSeq = latestLedger.sequence;

      if (currentSeq <= lastLedgerRef.current) return;
      if (!CONTRACT_ADDRESS) return;

      const result = await server.getEvents({
        startLedger: lastLedgerRef.current || (currentSeq - 10),
        filters: [
          {
            type: "contract",
            contractIds: [CONTRACT_ADDRESS],
          },
        ],
        limit: 50,
      });

      if (result.events && result.events.length > 0) {
        const newEvents: ContractEvent[] = result.events
          .filter((evt: any) => {
            const topic0 = evt.topic?.[0];
            if (!topic0) return false;
            try {
              const topicStr = scValToNative(topic0);
              return topicStr === "flip";
            } catch {
              return false;
            }
          })
          .map((evt: any) => {
            let data: any[] = [];
            try {
              const val = evt.value?._attributes?.data;
              if (val) {
                const parsed = scValToNative(val);
                data = Array.isArray(parsed) ? parsed : [parsed];
              }
            } catch {
              data = [];
            }
            return {
              type: "flip",
              player: data[0]?.toString() || "",
              won: !!data[1],
              amount: data[2]?.toString() || "0",
              payout: data[3]?.toString() || "0",
              betId: data[4]?.toString() || "0",
              timestamp: Date.now(),
              txHash: evt.id || "",
            };
          });

        if (newEvents.length > 0) {
          setEvents((prev) => [...newEvents, ...prev].slice(0, 100));
        }
      }

      lastLedgerRef.current = currentSeq;
    } catch (err) {
      console.debug("Event polling error:", err);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
    pollingRef.current = setInterval(fetchEvents, 5000);
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [fetchEvents]);

  return { events };
}
