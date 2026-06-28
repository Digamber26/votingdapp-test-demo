"use client";

import { useContractEvents } from "@/hooks/useEvents";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Activity } from "lucide-react";

export function ActivityFeed() {
  const { events } = useContractEvents();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Activity className="h-5 w-5" />
          Recent Activity
        </CardTitle>
        <CardDescription>Live contract events from the network</CardDescription>
      </CardHeader>
      <CardContent>
        {events.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No recent events</p>
            <p className="text-sm">Events will appear as bets are placed</p>
          </div>
        ) : (
          <ScrollArea className="h-[300px]">
            <div className="space-y-2">
              {events.slice(0, 20).map((event, i) => (
                <div
                  key={`${event.betId}-${i}`}
                  className="flex items-center justify-between p-3 rounded-lg border bg-card"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{event.won ? "🎉" : "😞"}</span>
                    <div>
                      <p className="text-sm font-medium">
                        {event.type === "flip" ? "Coin Flip" : event.type}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {event.player.slice(0, 8)}...
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant={event.won ? "success" : "destructive"}>
                      {event.won ? `+${event.payout}` : "Lost"}
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(event.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
