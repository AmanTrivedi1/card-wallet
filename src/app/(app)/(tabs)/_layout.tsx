import { Tabs } from "expo-router/js-tabs";
import { ICON_STROKE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { TabBar } from "@/components/ui/tab-bar";
import { TAB_LABELS } from "@/lib/navigation.messages";
import {
  CalendarDays,
  ChartNoAxesColumn,
  CreditCard,
  UserRound,
  UsersRound,
} from "lucide-react-native";

export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: TAB_LABELS.cards,
          tabBarIcon: ({ color, size }) => (
            <CreditCard color={color} size={size} strokeWidth={ICON_STROKE.line} />
          ),
        }}
      />
      <Tabs.Screen
        name="bills"
        options={{
          title: TAB_LABELS.bills,
          tabBarIcon: ({ color, size }) => (
            <CalendarDays color={color} size={size} strokeWidth={ICON_STROKE.line} />
          ),
        }}
      />
      <Tabs.Screen
        name="split"
        options={{
          title: TAB_LABELS.split,
          tabBarIcon: ({ color, size }) => (
            <UsersRound color={color} size={size} strokeWidth={ICON_STROKE.line} />
          ),
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          title: TAB_LABELS.analytics,
          tabBarIcon: ({ color, size }) => (
            <ChartNoAxesColumn color={color} size={size} strokeWidth={ICON_STROKE.line} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: TAB_LABELS.profile,
          tabBarIcon: ({ color, size }) => (
            <UserRound color={color} size={size} strokeWidth={ICON_STROKE.line} />
          ),
        }}
      />
    </Tabs>
  );
}
