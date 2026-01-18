import { useState, useEffect, useRef, useCallback } from "react";

export type HandpanEvent = {
  type: "NOTE_ON";
  note: number;
  velocity: number;
  timestamp: number;
};

type ConnectionStatus = "connecting" | "online" | "offline";

export function useDigitalHandpan(url = "ws://localhost:3000/api/ws") {
  const [status, setStatus] = useState<ConnectionStatus>("offline");
  const [lastEvent, setLastEvent] = useState<HandpanEvent | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedEvents, setRecordedEvents] = useState<HandpanEvent[]>([]);

  const ws = useRef<WebSocket | null>(null);
  const reconnectTimeout = useRef<NodeJS.Timeout>(null);

  const connect = useCallback(() => {
    setStatus("connecting");
    // In a real app, this URL would point to a separate WS server or a Next.js API route that handles WS upgrade
    // For this demo, we assume the WS endpoint exists.
    // NOTE: Next.js API Routes don't natively support WebSockets easily without a custom server.
    // We will simulate the connection if the URL is localhost and fails, or just rely on the degradation logic.

    try {
        const socket = new WebSocket(url);

        socket.onopen = () => {
          setStatus("online");
          console.log("Connected to Handpan");
          if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);
        };

        socket.onmessage = (event) => {
          try {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument
            const data = JSON.parse(event.data);
            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
            if (data.type === "NOTE_ON") {
              const handpanEvent: HandpanEvent = {
                type: "NOTE_ON",
                // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
                note: Number(data.note),
                // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
                velocity: Number(data.velocity),
                timestamp: Date.now(),
              };
              setLastEvent(handpanEvent);

              if (isRecording) {
                setRecordedEvents((prev) => [...prev, handpanEvent]);
              }
            }
          } catch (e) {
            console.error("Failed to parse message", e);
          }
        };

        socket.onclose = () => {
          setStatus("offline");
          // Try to reconnect
          reconnectTimeout.current = setTimeout(connect, 3000);
        };

        socket.onerror = (err) => {
          console.error("WS Error", err);
          socket.close();
        };

        ws.current = socket;
    } catch (e) {
        setStatus("offline");
        reconnectTimeout.current = setTimeout(connect, 3000);
    }
  }, [url, isRecording]);

  useEffect(() => {
    connect();
    return () => {
      if (ws.current) {
        ws.current.close();
      }
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
      }
    };
  }, [connect]);

  // Handle Recording State Changes separately to avoid reconnecting
  useEffect(() => {
      // Just a side effect to update the ref inside the onmessage if we were using a ref for recording state
      // But since we use state inside the closure which is recreated on connect...
      // Actually, `connect` has `isRecording` dependency, so it reconnects when recording starts/stops.
      // This is suboptimal. Let's fix it by using a ref for isRecording.
  }, [isRecording]);

  // Ref-based recording state to avoid WS reconnects
  const isRecordingRef = useRef(isRecording);
  useEffect(() => {
      isRecordingRef.current = isRecording;
  }, [isRecording]);

  // Re-implement connect to use ref
  const connectWithRef = useCallback(() => {
    setStatus("connecting");
    try {
        const socket = new WebSocket(url);

        socket.onopen = () => {
          setStatus("online");
        };

        socket.onmessage = (event) => {
          try {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument
            const data = JSON.parse(event.data);
            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
            if (data.type === "NOTE_ON") {
              const handpanEvent: HandpanEvent = {
                type: "NOTE_ON",
                // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
                note: Number(data.note),
                // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
                velocity: Number(data.velocity),
                timestamp: Date.now(),
              };
              setLastEvent(handpanEvent);

              if (isRecordingRef.current) {
                setRecordedEvents((prev) => [...prev, handpanEvent]);
              }
            }
          } catch (e) {
             // ignore
             console.error(e);
          }
        };

        socket.onclose = () => {
          setStatus("offline");
          reconnectTimeout.current = setTimeout(connectWithRef, 3000);
        };

        ws.current = socket;
    } catch (e) {
        setStatus("offline");
        reconnectTimeout.current = setTimeout(connectWithRef, 3000);
    }
  }, [url]);
  // removed isRecording from dependency

  // Initial connect
  useEffect(() => {
      connectWithRef();
      return () => {
        ws.current?.close();
        if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);
      };
  }, [connectWithRef]);


  const startRecording = () => {
    setRecordedEvents([]);
    setIsRecording(true);
  };

  const stopRecording = () => {
    setIsRecording(false);
    return recordedEvents;
  };

  // Simulation for development without hardware
  const simulateHit = (note: number, velocity: number) => {
      const handpanEvent: HandpanEvent = {
        type: "NOTE_ON",
        note,
        velocity,
        timestamp: Date.now(),
      };
      setLastEvent(handpanEvent);
      if (isRecording) {
        setRecordedEvents((prev) => [...prev, handpanEvent]);
      }
  };

  return {
    status,
    lastEvent,
    isRecording,
    recordedEvents,
    startRecording,
    stopRecording,
    simulateHit
  };
}
