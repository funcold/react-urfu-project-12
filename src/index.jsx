import { createRoot } from "react-dom/client";
import { io } from "socket.io-client";
import init from "./init.jsx";

const dsn = import.meta.env.VITE_SENTRY_DSN;
if (dsn) {
  const Sentry = await import("@sentry/react");
  Sentry.init({ dsn });
}

createRoot(document.getElementById("root")).render(await init(io()));
