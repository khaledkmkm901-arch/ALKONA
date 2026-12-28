import { useEffect,useState } from "react";
import { View,Text,StyleSheet,Pressable,Alert,ActivityIndicator,TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../../src/theme";
import { supabase } from "../../src/supabase";

export default function ProfileScreen(){
 const [userId,setUserId]=useState<string|null>(null);
 const [email,setEmail]=useState("");
 const [username,setUsername]=useState("");
 const [displayName,setDisplayName]=useState("");
 const [bio,setBio]=useState("");
 const [followers,setFollowers]=useState(0);
 const [following,setFollowing]=useState(0);
 const [posts,setPosts]=useState(0);
 const [loading,setLoading]=useState(true);
 const [saving,setSaving]=useState(false);
 useEffect(()=>{load();},[]);
 async function load(){
  const {data}=await supabase.auth.getUser();
  const user=data.user;
  if(!user){setLoading(false);return;}
  setUserId(user.id);setEmail(user.email||"");
  const {data:profile,error}=await supabase.from("profiles").select("username,display_name,bio").eq("id",user.id).maybeSingle();
  if(error)Alert.alert("تعذر تحميل الملف",error.message);
  if(profile){setUsername(profile.username||"");setDisplayName(profile.display_name||"");setBio(profile.bio||"");}
  const [f1,f2,p]=await Promise.all([
   supabase.from("follows").select("*",{count:"exact",head:true}).eq("following_id",user.id),
   supabase.from("follows").select("*",{count:"exact",head:true}).eq("follower_id",user.id),
   supabase.from("posts").select("*",{count:"exact",head:true}).eq("author_id",user.id)
  ]);
  setFollowers(f1.count||0);setFollowing(f2.count||0);setPosts(p.count||0);setLoading(false);
 }
 async function save(){
  if(!userId)return;
  const clean=username.trim().toLowerCase().replace(/[^a-z0-9_]/g,"");
  if(clean.length<3){Alert.alert("اسم المستخدم قصير","استخدم 3 أحرف على الأقل.");return;}
  setSaving(true);
  const {error}=await supabase.from("profiles").upsert({id:userId,username:clean,display_name:displayName.trim(),bio:bio.trim(),updated_at:new Date().toISOString()},{onConflict:"id"});
  setSaving(false);
  if(error)Alert.alert("تعذر الحفظ",error.message);else Alert.alert("تم الحفظ","تم تحديث ملفك الشخصي.");
 }
 async function signOut(){
  const {error}=await supabase.auth.signOut();
  if(error)Alert.alert("تعذر تسجيل الخروج",error.message);
  else {const {router}=await import("expo-router");router.replace("/auth");}
 }
 if(loading)return <View style={s.page}><ActivityIndicator color={theme.secondary}/></View>;
 if(!userId)return <View style={s.page}><Text style={s.title}>سجّل الدخول لعرض ملفك</Text></View>;
 return <View style={s.page}>
  <View style={s.avatar}><Ionicons name="person" size={38} color="#fff"/></View>
  <Text style={s.title}>ملفك الشخصي</Text><Text style={s.email}>{email}</Text>
  <View style={s.stats}>
   <View><Text style={s.num}>{followers}</Text><Text style={s.label}>المتابعون</Text></View>
   <View><Text style={s.num}>{following}</Text><Text style={s.label}>يتابعهم</Text></View>
   <View><Text style={s.num}>{posts}</Text><Text style={s.label}>المنشورات</Text></View>
  </View>
  <TextInput value={displayName} onChangeText={setDisplayName} placeholder="الاسم الظاهر" placeholderTextColor={theme.muted} style={s.input}/>
  <TextInput value={username} onChangeText={setUsername} placeholder="اسم المستخدم" placeholderTextColor={theme.muted} autoCapitalize="none" style={s.input}/>
  <TextInput value={bio} onChangeText={setBio} placeholder="نبذة عنك" placeholderTextColor={theme.muted} multiline style={[s.input,{height:82,textAlignVertical:"top",paddingTop:12}]}/>
  <Pressable style={s.save} onPress={save} disabled={saving}><Text style={s.saveText}>{saving?"جارٍ الحفظ...":"حفظ التعديلات"}</Text></Pressable>
  <Pressable style={s.logout} onPress={signOut}><Ionicons name="log-out-outline" color={theme.danger} size={19}/><Text style={s.logoutText}>تسجيل الخروج</Text></Pressable>
 </View>
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:theme.background,alignItems:"center",padding:22,paddingTop:35},avatar:{width:84,height:84,borderRadius:42,backgroundColor:theme.surfaceAlt,alignItems:"center",justifyContent:"center",borderWidth:2,borderColor:theme.secondary},title:{color:theme.text,fontSize:22,fontWeight:"900",marginTop:12},email:{color:theme.muted,fontSize:12,marginTop:4},stats:{flexDirection:"row",justifyContent:"space-around",width:"100%",backgroundColor:theme.surface,borderRadius:16,padding:17,marginTop:22,marginBottom:20},num:{color:theme.text,fontWeight:"900",fontSize:19,textAlign:"center"},label:{color:theme.muted,fontSize:11,marginTop:5},input:{width:"100%",height:48,borderRadius:12,borderWidth:1,borderColor:theme.border,backgroundColor:theme.surface,color:theme.text,paddingHorizontal:13,textAlign:"right",marginBottom:10},save:{width:"100%",height:48,backgroundColor:theme.primary,borderRadius:13,alignItems:"center",justifyContent:"center",marginTop:4},saveText:{color:"#fff",fontWeight:"800"},logout:{flexDirection:"row",gap:8,alignItems:"center",padding:16},logoutText:{color:theme.danger,fontWeight:"700"}});
