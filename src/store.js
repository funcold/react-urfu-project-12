import { createContext, useContext } from "react";
import { createStore, useStore } from "zustand";
import { persist } from "zustand/middleware";
import profanity from "leo-profanity";
import createEvents from "./events.js";

export const AppContext = createContext(null);
export const useApp = () => useStore(useContext(AppContext));

export function createApp(socket, notify, client) {
  const filter = { ...profanity };
  filter.loadDictionary("en");
  filter.add(filter.getDictionary("ru"));
  return createStore(
    persist(
      (set, get) => ({
        events: createEvents(client, notify),
        clean: (text) => filter.clean(text.trim()),
        socket,
        notify,
        user: null,
        channelId: null,
        modal: null,
        select: (channelId) => set({ channelId }),
        open: (modal) => set({ modal }),
        setUser(user) {
          client.clear();
          set({ user, channelId: null, modal: null });
        },
        async request(path, method = "GET", data) {
          const { user, setUser } = get();
          try {
            const response = await fetch(`/api/v1/${path}`, {
              method,
              headers: {
                ...(data && { "Content-Type": "application/json" }),
                ...(user && { Authorization: `Bearer ${user.token}` }),
              },
              body: JSON.stringify(data),
            });
            if (!response.ok) throw response;
            return await response.json();
          } catch (error) {
            if (error.status === 401 && user) setUser(null);
            if (![401, 409].includes(error.status)) notify("offline");
            throw error;
          }
        },
      }),
      { name: "hexlet-chat", partialize: ({ user }) => ({ user }) },
    ),
  );
}
