import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import {
  Anchor,
  Button,
  Center,
  Container,
  Group,
  MantineProvider,
  Paper,
  Text,
  Title,
} from "@mantine/core";
import { createNotificationsStore, Notifications, showNotification } from "@mantine/notifications";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";
import { createInstance } from "i18next";
import { I18nextProvider, useTranslation } from "react-i18next";
import { AppContext, createApp, useApp } from "./store.js";
import Auth from "./Auth.jsx";
import Chat from "./Chat.jsx";
import ru from "./ru.js";

function App() {
  const { t } = useTranslation();
  const { user, setUser } = useApp();
  const home = <Navigate to="/" replace />;
  return (
    <>
      <Paper component="header" shadow="xs" radius={0}>
        <Container size="lg">
          <Group h={64} justify="space-between">
            <Anchor component={Link} to="/" fw={750} size="xl" c="indigo.8" underline="never">
              {t("brand")}
            </Anchor>
            {user && (
              <Group>
                <Text visibleFrom="xs" size="sm" c="dimmed">
                  {user.username}
                </Text>
                <Button variant="light" onClick={() => setUser(null)}>
                  {t("logout")}
                </Button>
              </Group>
            )}
          </Group>
        </Container>
      </Paper>
      <Routes>
        <Route path="/" element={user?.token ? <Chat /> : <Navigate to="/login" replace />} />
        <Route path="/login" element={user?.token ? home : <Auth key="login" />} />
        <Route path="/signup" element={user?.token ? home : <Auth key="signup" signup />} />
        <Route
          path="*"
          element={
            <Center h="65dvh">
              <Title>404 · {t("notFound")}</Title>
            </Center>
          }
        />
      </Routes>
    </>
  );
}

export default async function init(socket) {
  const i18n = createInstance();
  await i18n.init({
    lng: "ru",
    resources: { ru: { translation: ru } },
    interpolation: { escapeValue: false },
  });
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, networkMode: "always" } },
  });
  const notices = createNotificationsStore();
  const notify = (key) =>
    showNotification(
      {
        id: key,
        message: i18n.t(key),
        color: key === "offline" ? "red" : "teal",
      },
      notices,
    );
  const store = createApp(socket, notify, client);

  return (
    <MantineProvider theme={{ primaryColor: "indigo", defaultRadius: "md" }}>
      <Notifications store={notices} position="top-center" />
      <I18nextProvider i18n={i18n}>
        <QueryClientProvider client={client}>
          <AppContext.Provider value={store}>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </AppContext.Provider>
        </QueryClientProvider>
      </I18nextProvider>
    </MantineProvider>
  );
}
