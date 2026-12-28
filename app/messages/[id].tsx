import { useCallback,useEffect,useState } from "react";
import { ActivityIndicator,Alert,FlatList,KeyboardAvoidingView,Platform,Pressable,StyleSheet,Text,TextInput,View } from "react-native";
import { useLocalSearchParams,router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../../src/supabase";
import { theme } from "../../src/theme";
type Msg={id:string;body:string;sender_id:string;created_at:string};
export default function ConversationScreen(){
 const {id,title}=useLocalSearchParams<{id:string;title?:string}>();
 const [messages,setMessages]=useState<Msg[]>([]);
 const [body,setBody]=useState("");
 const [userId,setUserId]=useState("");
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState(false);
 const load=useCallback(async()=>{
  if(!id)return;
  const {data:auth}=await supabase.auth.getUser();if(auth.user)setUserId(auth.user.id);
  const {data,error}=await supabase.from("messages").select("id,body,sender_id,created_at").eq("conversation_id",id).order("created_at",{ascending:true}).limit(200);
  if(error)Alert.alert("تعذر تحميل الرسائل",error.message);else setMessages(data||[]);
  setLoading(false);
 },[id]);
 useEffect(()=>{load();},[load]);
 async function send(){
  const text=body.trim();if(!text||!id||busy)return;
  const {data:auth}=await supabase.auth.getUser();if(!auth.user){Alert.alert("انتهت الجلسة","سجّل الدخول مجدداً.");return;}
  setBusy(true);
  const {error}=await supabase.from("messages").insert({conversation_id:id,sender_id:auth.user.id,body:text});
  if(error)Alert.alert("تعذر إرسال الرسالة",error.message);else{setBody("");await load();}
  setBusy(false);
 }
 return <KeyboardAvoidingView style={s.page} behavior={Platform.OS==="ios"?"padding":undefined}>
  <View style={s.header}><Pressable onPress={()=>router.back()}><Ionicons name="arrow-forward" size={23} color={theme.text}/></Pressable><Text style={s.title}>{title||"محادثة"}</Text><Pressable onPress={load}><Ionicons name="refresh" size={20} color={theme.secondary}/></Pressable></View>
  {loading?<ActivityIndicator color={theme.secondary} style={{marginTop:30}}/>:
   <FlatList data={messages} keyExtractor={x=>x.id} contentContainerStyle={s.list} ListEmptyComponent={<Text style={s.empty}>ابدأ المحادثة بإرسال أول رسالة.</Text>}
    renderItem={({item})=><View style={[s.bubble,item.sender_id===userId?s.mine:s.theirs]}><Text style={s.message}>{item.body}</Text><Text style={s.time}>{new Date(item.created_at).toLocaleTimeString("ar",{hour:"2-digit",minute:"2-digit"})}</Text></View>}/>}
  <View style={s.composer}><TextInput value={body} onChangeText={setBody} placeholder="اكتب رسالة..." placeholderTextColor={theme.muted} style={s.input} multiline maxLength={10000}/><Pressable onPress={send} disabled={busy||!body.trim()} style={[s.send,(busy||!body.trim())&&{opacity:.45}]}><Ionicons name="send" size={19} color="#fff"/></Pressable></View>
 </KeyboardAvoidingView>
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:theme.background},header:{height:58,flexDirection:"row",alignItems:"center",gap:15,paddingHorizontal:18,borderBottomWidth:1,borderBottomColor:theme.border},title:{flex:1,color:theme.text,fontSize:17,fontWeight:"800"},list:{padding:15,flexGrow:1,justifyContent:"flex-end"},bubble:{maxWidth:"82%",padding:12,borderRadius:15,marginBottom:10},mine:{alignSelf:"flex-start",backgroundColor:"#39265D",borderBottomLeftRadius:4},theirs:{alignSelf:"flex-end",backgroundColor:theme.surface,borderBottomRightRadius:4},message:{color:theme.text,fontSize:14,lineHeight:21},time:{color:"#B9B0CA",fontSize:9,marginTop:5,textAlign:"left"},empty:{color:theme.muted,textAlign:"center",marginTop:30},composer:{flexDirection:"row",alignItems:"flex-end",gap:10,padding:12,borderTopWidth:1,borderTopColor:theme.border},input:{flex:1,minHeight:44,maxHeight:120,backgroundColor:theme.surface,color:theme.text,borderRadius:15,paddingHorizontal:14,paddingTop:12,textAlign:"right"},send:{width:44,height:44,borderRadius:14,backgroundColor:theme.primary,alignItems:"center",justifyContent:"center"}});
