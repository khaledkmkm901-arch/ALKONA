import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../../src/theme";

const items = [
  { name: "index", title: "الرئيسية", icon: "home-outline", active: "home" },
  { name: "discover", title: "اكتشف", icon: "compass-outline", active: "compass" },
  { name: "create", title: "إنشاء", icon: "add-circle-outline", active: "add-circle" },
  { name: "messages", title: "الرسائل", icon: "chatbubble-ellipses-outline", active: "chatbubble-ellipses" },
  { name: "profile", title: "صفحتي", icon: "person-circle-outline", active: "person-circle" },
] as const;

export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: theme.secondary,
      tabBarInactiveTintColor: theme.muted,
      tabBarStyle: {
        backgroundColor: "#141122",
        borderTopColor: theme.border,
        height: 88,
        paddingTop: 10,
        paddingBottom: 24,
        elevation: 12,
      },
      tabBarLabelStyle: { fontSize: 10, fontWeight: "600" },
    }}>
      {items.map((item) => (
        <Tabs.Screen key={item.name} name={item.name} options={{
          title: item.title,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={(focused ? item.active : item.icon) as any} size={size + 2} color={color} />
          ),
        }} />
      ))}
    </Tabs>
  );
}