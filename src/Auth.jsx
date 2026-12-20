import { Anchor, Button, Center, Group, Paper, Stack, Text, TextInput, Title } from "@mantine/core";
import { hasLength, isNotEmpty, matchesField, useForm } from "@mantine/form";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useApp } from "./store.js";

export default function Auth({ signup = false }) {
  const { t } = useTranslation();
  const { request, setUser } = useApp();
  const required = isNotEmpty(t("required"));
  const form = useForm({
    initialValues: { username: "", password: "", confirm: "" },
    validateInputOnBlur: signup,
    validate: {
      username: signup ? hasLength({ min: 3, max: 20 }, t("length")) : required,
      password: signup ? hasLength({ min: 6 }, t("minPassword")) : required,
      ...(signup && { confirm: matchesField("password", t("mismatch")) }),
    },
  });
  const submit = form.onSubmit(async ({ username, password }) => {
    try {
      setUser(
        await request(signup ? "signup" : "login", "POST", { username: username.trim(), password }),
      );
    } catch (error) {
      if (error.status === 401) form.setFieldError("password", t("invalid"));
      if (error.status === 409) form.setFieldError("username", t("exists"));
    }
  });

  return (
    <Center bg="gray.0" mih="calc(100dvh - 64px)" p="md">
      <Paper withBorder shadow="sm" p="xl" w="100%" maw={420} radius="lg">
        <Stack component="form" onSubmit={submit}>
          <Title order={2}>{t(signup ? "signup" : "signIn")}</Title>
          <TextInput
            autoFocus
            label={t(signup ? "username" : "nickname")}
            autoComplete="username"
            {...form.getInputProps("username")}
          />
          <TextInput
            type="password"
            label={t("password")}
            autoComplete={signup ? "new-password" : "current-password"}
            {...form.getInputProps("password")}
          />
          {signup && (
            <TextInput
              type="password"
              label={t("confirm")}
              autoComplete="new-password"
              {...form.getInputProps("confirm")}
            />
          )}
          <Button type="submit" mt="xs" loading={form.submitting}>
            {t(signup ? "register" : "login")}
          </Button>
          <Group justify="center" gap="xs">
            <Text size="sm" c="dimmed">
              {t(signup ? "hasAccount" : "noAccount")}
            </Text>
            <Anchor size="sm" component={Link} to={signup ? "/login" : "/signup"}>
              {t(signup ? "login" : "signup")}
            </Anchor>
          </Group>
        </Stack>
      </Paper>
    </Center>
  );
}
