"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Player } from "@/types";

export type EventStreamStatus = "connecting" | "connected" | "reconnecting" | "disconnected";

interface PlayerCreatedEvent {
    eventId: string;
    eventType: "player.created";
    aggregateId: string;
    occurredAt: string;
    payload: Player;
}

interface PlayerEventContextValue {
    events: PlayerCreatedEvent[];
    latestEvent: PlayerCreatedEvent | null;
    status: EventStreamStatus;
}

const PlayerEventContext = createContext<PlayerEventContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function isPlayerCreatedEvent(value: unknown): value is PlayerCreatedEvent {
    if (!isRecord(value) || !isRecord(value.payload)) return false;

    const player = value.payload;
    return value.eventType === "player.created"
        && typeof value.eventId === "string"
        && typeof value.aggregateId === "string"
        && typeof value.occurredAt === "string"
        && typeof player.id === "number"
        && typeof player.firstName === "string"
        && typeof player.lastName === "string"
        && typeof player.dateOfBirth === "string"
        && typeof player.position === "string"
        && typeof player.teamId === "number";
}

export function PlayerEventProvider({ children }: Readonly<{ children: ReactNode }>) {
    const [events, setEvents] = useState<PlayerCreatedEvent[]>([]);
    const [status, setStatus] = useState<EventStreamStatus>("connecting");
    const seenEventIds = useRef(new Set<string>());

    useEffect(() => {
        const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");
        const source = new EventSource(`${apiUrl}/api/v1/dashboard/events`);

        source.onopen = () => setStatus("connected");
        source.onerror = () => {
            setStatus(source.readyState === EventSource.CONNECTING ? "reconnecting" : "disconnected");
        };

        const onPlayerCreated = (event: Event) => {
            if (!(event instanceof MessageEvent) || typeof event.data !== "string") return;

            let parsed: unknown;
            try {
                parsed = JSON.parse(event.data);
            } catch (error) {
                console.error("Could not parse player.created event from server.", error);
                return;
            }

            if (!isPlayerCreatedEvent(parsed)) {
                console.error("Received an invalid player.created event.", parsed);
                return;
            }
            if (seenEventIds.current.has(parsed.eventId)) return;

            seenEventIds.current.add(parsed.eventId);
            if (seenEventIds.current.size > 200) {
                const oldestEventId = seenEventIds.current.values().next().value;
                if (oldestEventId) seenEventIds.current.delete(oldestEventId);
            }

            setEvents((current) => [parsed, ...current].slice(0, 5));
        };

        source.addEventListener("player.created", onPlayerCreated);
        return () => {
            source.removeEventListener("player.created", onPlayerCreated);
            source.close();
        };
    }, []);

    const latestEvent = events[0] ?? null;
    return (
        <PlayerEventContext.Provider value={{ events, latestEvent, status }}>
            {children}
        </PlayerEventContext.Provider>
    );
}

export function usePlayerEvents() {
    const context = useContext(PlayerEventContext);
    if (!context) {
        throw new Error("usePlayerEvents must be used within a PlayerEventProvider.");
    }
    return context;
}
