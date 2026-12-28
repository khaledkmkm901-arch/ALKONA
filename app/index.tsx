import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Redirect } from "expo-router";
import { supabase } from "../src/supabase";
import { theme } from "../src/theme";

export default function Index() {
  const [destination, setDestination] = useState<"/auth" | "/(tabs)" | null>(null);
  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!alive) return;
      const user = data.session?.user;
      if (!user) { setDestination("/auth"); return; }
      const { data: profile } = await supabase.from("profiles").select("id").eq("id", user.id).maybeSingle();
      if (!profile) {
        const base = String(user.user_metadata?.username || user.email?.split("@")[0] || "member")
          .toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 22) || "member";
        await supabase.from("profiles").upsert({
          id: user.id,
          username: base + "_" + user.id.slice(0, 5),
          display_name: String(user.user_metadata?.display_name || base),
        }, { onConflict: "id" });
      }
      if (alive) setDestination("/(tabs)");
    }).catch(() => { if (alive) setDestination("/auth"); });
    return () => { alive = false; };
  }, []);
  if (destination) return <Redirect href={destination} />;
  return <View style={{flex:1,backgroundColor:theme.background,alignItems:"center",justifyContent:"center"}}><ActivityIndicator color={theme.secondary} size="large"/></View>;
}