import { Client } from "@stomp/stompjs";
import { useCallback, useEffect, useRef, useState } from "react";
import SockJS from "sockjs-client";
import { getRoom } from "../api/roomApi";

const WS_URL = "http://localhost:8080/ws";

export function useGameSocket(roomCode, username, token) {
  const [room, setRoom] = useState(null);
  const [connected, setConnected] = useState(false);
  const clientRef = useRef(null);

  useEffect(() => {
    if (!roomCode || !username) {
      return;
    }

    getRoom(roomCode, token).then((data) => {
      if (data) {
        setRoom(data);
      }
    });

    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      reconnectDelay: 5000,
      onConnect: () => {
        setConnected(true);
        client.subscribe(`/topic/room/${roomCode}`, (message) => {
          const updatedRoom = JSON.parse(message.body);
          setRoom(updatedRoom);
        });
      },
      onDisconnect: () => setConnected(false),
    });

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate;
    };
  }, [roomCode, username, token]);

  const sendProgress = useCallback(
    (progress) => {
      if (!clientRef.current?.connected) return;
      clientRef.current.publish({
        destination: `/app/room/${roomCode}/progress`,
        body: JSON.stringify({ username, ...progress }),
      });
    },
    [roomCode, username],
  );

  return { room, connected, sendProgress };
}
