import { Text, View } from "react-native";
import { DEFAULT_PAGE_SIZE } from "@mandaozi/shared/constants";
import { ok } from "@mandaozi/shared/types";

/**
 * Minimal scaffold only (Phase 4).
 * Proves workspace wiring to shared/business packages; no feature UI yet.
 */
export default function HomeScreen() {
  const health = ok({ ready: true, defaultPageSize: DEFAULT_PAGE_SIZE });

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Text>Mandaozi Mobile Scaffold</Text>
      <Text>{health.ok ? "shared package: ok" : "shared package: error"}</Text>
    </View>
  );
}
