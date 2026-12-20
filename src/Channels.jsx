import {
  ActionIcon,
  Button,
  Group,
  Menu,
  Modal,
  ScrollArea,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { hasLength, useForm } from "@mantine/form";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useApp } from "./store.js";

function ChannelModal({ channels }) {
  const { t } = useTranslation();
  const { modal, open, select, request, clean, events, notify } = useApp();
  const { type, channel } = modal;
  const remove = type === "remove";
  const close = () => open(null);
  const length = hasLength({ min: 3, max: 20 }, t("length"));
  const form = useForm({
    initialValues: { name: channel?.name ?? "" },
    validate: remove
      ? {}
      : {
          name: (value) =>
            length(value) || (channels.some((c) => c.name === clean(value)) ? t("unique") : null),
        },
  });
  const mutation = useMutation({
    networkMode: "always",
    mutationFn: ({ name }) => {
      const path = channel ? `channels/${channel.id}` : "channels";
      const method = { add: "POST", rename: "PATCH", remove: "DELETE" }[type];
      return request(path, method, remove ? undefined : { name: clean(name) });
    },
    onSuccess: (data) => {
      const event = { add: "newChannel", rename: "renameChannel", remove: "removeChannel" }[type];
      events[event](data);
      if (type === "add") select(data.id);
      notify(`success.${type}`);
      close();
    },
  });
  return (
    <Modal
      opened
      centered
      title={t(`title.${type}`)}
      onClose={close}
      closeOnEscape={!mutation.isPending}
      closeOnClickOutside={!mutation.isPending}
      withCloseButton={!mutation.isPending}
    >
      <Stack component="form" onSubmit={form.onSubmit((values) => mutation.mutate(values))}>
        {remove ? (
          <Text>{t("sure")}</Text>
        ) : (
          <TextInput
            data-autofocus
            label={t("channelName")}
            onFocusCapture={(e) => e.target.select()}
            {...form.getInputProps("name")}
          />
        )}
        <Group justify="end">
          <Button variant="default" disabled={mutation.isPending} onClick={close}>
            {t("cancel")}
          </Button>
          <Button
            type="submit"
            data-autofocus={remove || undefined}
            color={remove ? "red" : "indigo"}
            loading={mutation.isPending}
          >
            {t(remove ? "remove" : "send")}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

export default function Channels({ channels, active }) {
  const { t } = useTranslation();
  const { select, modal, open } = useApp();
  return (
    <Stack w={{ base: "36%", sm: 244 }} p={{ base: 6, sm: "md" }} bg="gray.0" gap="xs">
      <Group justify="space-between" wrap="nowrap" gap={2} h={42}>
        <Text fw={700}>{t("channels")}</Text>
        <ActionIcon variant="light" size="md" fz="xl" onClick={() => open({ type: "add" })}>
          +
        </ActionIcon>
      </Group>
      <ScrollArea scrollbars="y" flex={1} mih={0}>
        <Stack gap={4}>
          {channels.map((channel) => (
            <Group key={channel.id} gap={2} wrap="nowrap">
              <Button
                aria-pressed={active === channel.id}
                flex={1}
                miw={0}
                px="xs"
                justify="start"
                onClick={() => select(channel.id)}
                variant={active === channel.id ? "filled" : "subtle"}
              >
                <Text span truncate size="sm" fw={500}>{`# ${channel.name}`}</Text>
              </Button>
              {channel.removable && (
                <Menu position="bottom-end">
                  <Menu.Target>
                    <ActionIcon variant="subtle" aria-label={t("manage")}>
                      ▾
                    </ActionIcon>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Item onClick={() => open({ type: "rename", channel })}>
                      {t("rename")}
                    </Menu.Item>
                    <Menu.Item color="red" onClick={() => open({ type: "remove", channel })}>
                      {t("remove")}
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              )}
            </Group>
          ))}
        </Stack>
      </ScrollArea>
      {modal && <ChannelModal channels={channels} />}
    </Stack>
  );
}
