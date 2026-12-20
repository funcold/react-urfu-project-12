export default function createEvents(client, notify) {
  const upsert = (key) => (item) =>
    client.setQueryData([key], (items = []) =>
      items.some(({ id }) => id === item.id)
        ? items.map((old) => (old.id === item.id ? item : old))
        : [...items, item],
    );
  return {
    newChannel: upsert("channels"),
    renameChannel: upsert("channels"),
    newMessage: upsert("messages"),
    removeChannel: ({ id }) => {
      client.setQueryData(["channels"], (items) => items?.filter((c) => c.id !== id));
      client.setQueryData(["messages"], (items) => items?.filter((m) => m.channelId !== id));
    },
    connect: () => client.invalidateQueries(),
    disconnect: () => notify("offline"),
  };
}
