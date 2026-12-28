import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../src/supabase";
import { theme } from "../src/theme";

export default function AuthScreen() {
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
    if (!cleanEmail || password.length < 8 || (mode === "signup" && cleanUsername.length < 3)) {
      Alert.alert("تحقق من البيانات", mode === "signup"
        ? "أدخل اسم مستخدم من 3 أحرف على الأقل، وبريداً إلكترونياً، وكلمة مرور من 8 أحرف."
        : "أدخل بريدك الإلكتروني وكلمة مرور من 8 أحرف على الأقل.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { username: cleanUsername, display_name: username.trim() } },
        });
        if (error) throw error;
        if (data.session && data.user) {
          const { error: profileError } = await supabase.from("profiles").upsert({
            id: data.user.id,
            username: cleanUsername,
            display_name: username.trim(),
          }, { onConflict: "id" });
          if (profileError) throw profileError;
          router.replace("/(tabs)");
        } else {
          Alert.alert("تحقق من بريدك", "أرسلنا رسالة تأكيد إذا كان تأكيد البريد مفعّلاً. بعد التأكيد افتح ALKONA وسجّل الدخول.");
          setMode("login");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) throw error;
        if (data.user) {
          const candidate = String(data.user.user_metadata?.username || cleanEmail.split("@")[0])
            .toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 24) || "member";
          const { data: existing } = await supabase.from("profiles").select("id").eq("id", data.user.id).maybeSingle();
          if (!existing) {
            const { error: profileError } = await supabase.from("profiles").insert({
              id: data.user.id, username: candidate + "_" + data.user.id.slice(0, 5),
              display_name: String(data.user.user_metadata?.display_name || candidate),
            });
            if (profileError) throw profileError;
          }
        }
        router.replace("/(tabs)");
      }
    } catch (e: any) {
      Alert.alert("تعذر إكمال العملية", e?.message || "حدث خطأ غير متوقع.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={s.page} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <View style={s.logo}><Text style={s.v}>A</Text></View>
        <Text style={s.brand}>ALKONA</Text>
        <Text style={s.tag}>عالمك، قصتك، مجتمعك</Text>
        <View style={s.card}>
          <Text style={s.title}>{mode === "signup" ? "انضم إلى ألكونا" : "مرحباً بعودتك"}</Text>
          <Text style={s.hint}>{mode === "signup" ? "أنشئ حسابك وابدأ رحلتك" : "سجّل الدخول إلى حسابك"}</Text>
          {mode === "signup" && <TextInput value={username} onChangeText={setUsername} placeholder="اسم المستخدم" placeholderTextColor={theme.muted} autoCapitalize="none" maxLength={30} style={s.input}/>}
          <TextInput value={email} onChangeText={setEmail} placeholder="البريد الإلكتروني" placeholderTextColor={theme.muted} keyboardType="email-address" autoCapitalize="none" style={s.input}/>
          <TextInput value={password} onChangeText={setPassword} placeholder="كلمة المرور (8 أحرف على الأقل)" placeholderTextColor={theme.muted} secureTextEntry style={s.input}/>
          <Pressable style={[s.submit, busy && {opacity:0.6}]} disabled={busy} onPress={submit}>
            <Text style={s.submitText}>{busy ? "يرجى الانتظار..." : mode === "signup" ? "إنشاء حساب" : "تسجيل الدخول"}</Text>
            <Ionicons name="arrow-back" size={19} color="#fff"/>
          </Pressable>
          <Pressable onPress={() => setMode(mode === "signup" ? "login" : "signup")} style={s.switch}>
            <Text style={s.switchText}>{mode === "signup" ? "لديك حساب؟ تسجيل الدخول" : "ليس لديك حساب؟ إنشاء حساب"}</Text>
          </Pressable>
        </View>
        <Text style={s.foot}>بالمتابعة، أنت توافق على الالتزام بإرشادات مجتمع ALKONA.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
const s=StyleSheet.create({
 page:{flex:1,backgroundColor:theme.background},content:{flexGrow:1,justifyContent:"center",padding:24,paddingTop:48,paddingBottom:40,alignItems:"center"},
 logo:{width:70,height:70,borderRadius:23,backgroundColor:theme.surfaceAlt,borderWidth:1,borderColor:theme.primary,alignItems:"center",justifyContent:"center"},
 v:{fontSize:42,fontWeight:"900",color:theme.secondary},brand:{fontSize:28,fontWeight:"900",letterSpacing:3,color:theme.text,marginTop:12},tag:{color:theme.muted,marginTop:4,marginBottom:28},
 card:{width:"100%",maxWidth:440,backgroundColor:theme.surface,borderColor:theme.border,borderWidth:1,borderRadius:22,padding:20},
 title:{fontSize:22,fontWeight:"900",color:theme.text,textAlign:"right"},hint:{color:theme.muted,textAlign:"right",marginTop:6,marginBottom:20},
 input:{height:52,borderRadius:13,borderWidth:1,borderColor:theme.border,backgroundColor:theme.background,color:theme.text,paddingHorizontal:14,textAlign:"right",marginBottom:12},
 submit:{height:52,backgroundColor:theme.primary,borderRadius:14,alignItems:"center",justifyContent:"center",flexDirection:"row",gap:10,marginTop:8},
 submitText:{color:"#fff",fontSize:15,fontWeight:"800"},switch:{alignItems:"center",paddingTop:18},switchText:{color:"#D8B4FE",fontWeight:"700"},foot:{color:theme.muted,fontSize:11,textAlign:"center",lineHeight:18,marginTop:22}
});
