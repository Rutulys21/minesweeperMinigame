import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useRef,
} from "react";
import { getRoom } from "../api/roomApi";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

const RoomSocketContext = createContext(null);
const WS_URL = "http://localhost:8080/ws";

export function RoomSocketProvider({ roomCode, username, token, children }) {
  const [room, setRoom] = useState(null);
  const [connected, setConnected] = useState(false);
  const clientRef = useRef(null);

  useEffect(() => {
    if (!roomCode || !username) return;

    const refreshRoom = () => {
      getRoom(roomCode, token).then((data) => {
        if (data) setRoom(data);
      });
    };

    refreshRoom();

    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      reconnectDelay: 5000,
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      onConnect: () => {
        setConnected(true);
        client.subscribe(`/topic/room/${roomCode}`, (message) => {
          setRoom(JSON.parse(message.body));
        });
      },
      onDisconnect: () => setConnected(false),
    });

    client.activate();
    clientRef.current = client;

    const pollInterval = setInterval(refreshRoom, 3000);

    return () => {
      client.deactivate();
      clearInterval(pollInterval);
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

  return (
    <RoomSocketContext.Provider value={{ room, connected, sendProgress }}>
      {children}
    </RoomSocketContext.Provider>
  );
}

export function useRoomSocket() {
  const ctx = useContext(RoomSocketContext);
  if (!ctx)
    throw new Error(
      "useRoomSocket turi būti naudojamas RoomSocketProvider viduje",
    );
  return ctx;
}
