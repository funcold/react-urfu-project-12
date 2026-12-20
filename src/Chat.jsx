import { useEffect, useRef } from "react";
import {
  Box,
  Button,
  Center,
  Container,
  Group,
  Loader,
  Paper,
  ScrollArea,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useApp } from "./store.js";
import Channels from "./Channels.jsx";

function Messages({ channel, messages }) {
  const { t } = useTranslation();
  const { user, request, clean, events, modal } = useApp();
  const input = useRef(null);
  const viewport = useRef(null);
  const form = useForm({ initialValues: { body: "" } });
  const send = useMutation({
    networkMode: "always",
    mutationFn: ({ body }) =>
      request("messages", "POST", {
        body: clean(body),
        channelId: channel.id,
        username: user.username,
      }),
    onSuccess(message) {
      events.newMessage(message);
      form.reset();
    },
  });
  useEffect(() => {
    viewport.current.scrollTop = viewport.current.scrollHeight;
  }, [messages.length]);
  useEffect(() => {
    if (!modal && !send.isPending) input.current.focus();
  }, [modal, send.isPending]);

  return (
    <Stack flex={1} miw={0} gap={0} aria-hidden={!!modal}>
      <Box bg="indigo.0" px="lg" py="sm">
        <Text fw={700} truncate>
          {channel.name}
        </Text>
        <Text c="dimmed" size="sm">
          {t("messages", { count: messages.length })}
        </Text>
      </Box>
      <ScrollArea flex={1} mih={0} viewportRef={viewport} scrollbars="y">
        <Stack p="md" gap="xs">
          {messages.map(({ id, username, body }) => (
            <Text key={id} style={{ overflowWrap: "anywhere" }}>
              <b>{username}</b>: <span>{body}</span>
            </Text>
          ))}
        </Stack>
      </ScrollArea>
      <Group
        component="form"
        p={{ base: "xs", sm: "md" }}
        gap="xs"
        wrap="nowrap"
        onSubmit={form.onSubmit((values) => send.mutate(values))}
      >
        <TextInput
          ref={input}
          flex={1}
          miw={0}
          aria-label={t("message")}
          placeholder={t("placeholder")}
          disabled={send.isPending}
          {...form.getInputProps("body")}
        />
        <Button type="submit" px="xs" loading={send.isPending} disabled={!form.values.body.trim()}>
          {t("send")}
        </Button>
      </Group>
    </Stack>
  );
}

export default function Chat() {
  const { t } = useTranslation();
  const { socket, events, channelId, request } = useApp();
  const channels = useQuery({ queryKey: ["channels"], queryFn: () => request("channels") });
  const messages = useQuery({ queryKey: ["messages"], queryFn: () => request("messages") });
  useEffect(() => {
    const listeners = Object.entries(events);
    listeners.forEach(([event, handler]) => socket.on(event, handler));
    return () => listeners.forEach(([event, handler]) => socket.off(event, handler));
  }, [socket, events]);

  if (channels.isError || messages.isError) {
    return (
      <Center h="65dvh">
        <Button onClick={events.connect}>{t("retry")}</Button>
      </Center>
    );
  }
  if (channels.isPending || messages.isPending)
    return (
      <Center h="65dvh">
        <Loader />
      </Center>
    );
  const channel = channels.data.find((item) => item.id === channelId) ?? channels.data[0];
  return (
    <Box bg="gray.0" py={{ base: 0, sm: "xl" }}>
      <Container size="lg" px={{ base: 0, sm: "md" }}>
        <Paper
          withBorder
          shadow="sm"
          radius="lg"
          display="flex"
          style={{ overflow: "hidden" }}
          h={{ base: "calc(100dvh - 64px)", sm: "calc(100dvh - 128px)" }}
        >
          <Channels channels={channels.data} active={channel.id} />
          <Messages
            key={channel.id}
            channel={channel}
            messages={messages.data.filter((m) => m.channelId === channel.id)}
          />
        </Paper>
      </Container>
    </Box>
  );
}
