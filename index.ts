// Background tasks run without opening a screen, so they load before the router. The order matters.
import "@/features/statements/services/gmail-daily-check.service";
import "expo-router/entry";
