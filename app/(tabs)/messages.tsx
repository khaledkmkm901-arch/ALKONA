import { useCallback,useEffect,useState } from "react";
import { ActivityIndicator,Alert,FlatList,Pressable,StyleSheet,Text,TextInput,View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../../src/supabase";
import { theme } from "../../src/theme";
type Row={id:string;title:string|null;is_group:boolean;created_at:string;last?:string;other?:string};
export default function MessagesScreen(){
 const [rows,setRows]=useState<Row[]>([]);
 const [query,setQuery]=useState("");
 const [matches,setMatches]=useState<any[]>([]);
 const [loading,setLoading]=useState(true);
 const [searching,setSearching]=useState(false);
 const load=useCallback(async()=>{
  const {data:auth}=await supabase.auth.getUser();const user=auth.user;
  if(!user){setLoading(false);return;}
  const {data:members,error}=await supabase.from("conversation_members").select("conversation_id").eq("user_id",user.id);
  if(error){Alert.alert("تعذر تحميل المحادثات",error.message);setLoading(false);return;}
  const ids=(members||[]).map(x=>x.conversation_id);
  if(!ids.length){setRows([]);setLoading(false);return;}
  const {data:convs,error:convError}=await supabase.from("conversations").select("id,title,is_group,created_at").in("id",ids).order("created_at",{ascending:false});
  if(convError){Alert.alert("تعذر تحميل المحادثات",convError.message);setLoading(false);return;}
  const result:Row[]=[];
  for(const c of convs||[]){
   const {data:msg}=await supabase.from("messages").select("body,created_at").eq("conversation_id",c.id).order("created_at",{ascending:false}).limit(1).maybeSingle();
   const {data:otherMembers}=await supabase.from("conversation_members").select("user_id").eq("conversation_id",c.id).neq("user_id",user.id).limit(1);
   let other="";
   if(otherMembers?.[0]){const {data:p}=await supabase.from("profiles").select("display_name,username").eq("id",otherMembers[0].user_id).maybeSingle();other=p?.display_name||p?.username||"";}
   result.push({...c,last:msg?.body||"ابدأ المحادثة",other});
  }
  setRows(result);setLoading(false);
 },[]);
 useEffect(()=>{load();},[load]);
 async function search(){
  const q=query.trim().replace(/^@/,"");if(q.length<2){setMatches([]);return;}
  setSearching(true);
  const {data:auth}=await supabase.auth.getUser();
  const {data,error}=await supabase.from("profiles").select("id,username,display_name").ilike("username",q+"%").neq("id",auth.user?.id||"").limit(10);
  if(error)Alert.alert("تعذر البحث",error.message);else setMatches(data||[]);
  setSearching(false);
 }
 async function startChat(person:any){
  const {data:auth}=await supabase.auth.getUser();const user=auth.user;
  if(!user)return;
  const {data:conv,error}=await supabase.from("conversations").insert({created_by:user.id,is_group:false}).select("id").single();
  if(error){Alert.alert("تعذر إنشاء المحادثة",error.message);return;}
  const {error:membersError}=await supabase.from("conversation_members").insert([{conversation_id:conv.id,user_id:user.id},{conversation_id:conv.id,user_id:person.id}]);
  if(membersError){Alert.alert("تعذر إضافة المشاركين",membersError.message);return;}
  router.push({pathname:"/messages/[id]",params:{id:conv.id,title:person.display_name||person.username}});
 }
 return <View style={s.page}>
  <Text style={s.title}>الرسائل</Text><Text style={s.sub}>محادثاتك الخاصة في ALKONA</Text>
  <View style={s.search}><TextInput value={query} onChangeText={setQuery} placeholder="ابحث باسم المستخدم لبدء محادثة" placeholderTextColor={theme.muted} style={s.input} autoCapitalize="none"/><Pressable onPress={search}><Ionicons name="search" size={21} color={theme.secondary}/></Pressable></View>
  {searching&&<ActivityIndicator color={theme.secondary}/>}
  {matches.map(p=><Pressable key={p.id} style={s.match} onPress={()=>startChat(p)}><View style={s.avatar}><Text style={s.avatarText}>{(p.display_name||p.username||"A").slice(0,1).toUpperCase()}</Text></View><View style={{flex:1}}><Text style={s.name}>{p.display_name||p.username}</Text><Text style={s.handle}>@{p.username}</Text></View><Text style={s.start}>مراسلة</Text></Pressable>)}
  <Text style={s.heading}>محادثاتك</Text>
  {loading?<ActivityIndicator color={theme.secondary} style={{marginTop:25}}/>:
   <FlatList data={rows} keyExtractor={x=>x.id} contentContainerStyle={{paddingBottom:24}} ListEmptyComponent={<View style={s.empty}><Ionicons name="chatbubbles-outline" size={42} color={theme.secondary}/><Text style={s.emptyText}>لا توجد محادثات بعد. ابحث عن شخص لبدء محادثة.</Text></View>}
    renderItem={({item})=><Pressable style={s.row} onPress={()=>router.push({pathname:"/messages/[id]",params:{id:item.id,title:item.title||item.other||"محادثة"}})}><View style={s.avatar}><Ionicons name={item.is_group?"people":"person"} size={20} color={theme.secondary}/></View><View style={{flex:1}}><Text style={s.name}>{item.title||item.other||"محادثة جديدة"}</Text><Text style={s.preview} numberOfLines={1}>{item.last}</Text></View><Ionicons name="chevron-back" color={theme.muted}/></Pressable>}/>
  }
 </View>
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:theme.background,padding:19,paddingTop:28},title:{fontSize:27,fontWeight:"900",color:theme.text},sub:{color:theme.muted,marginTop:5,marginBottom:18},search:{height:50,backgroundColor:theme.surface,borderWidth:1,borderColor:theme.border,borderRadius:14,flexDirection:"row",alignItems:"center",paddingHorizontal:13,gap:10},input:{flex:1,color:theme.text,textAlign:"right"},heading:{color:theme.text,fontWeight:"800",fontSize:17,marginTop:25,marginBottom:12},match:{flexDirection:"row",alignItems:"center",gap:11,padding:11,backgroundColor:theme.surface,borderRadius:13,marginTop:7},avatar:{width:43,height:43,borderRadius:22,backgroundColor:theme.surfaceAlt,alignItems:"center",justifyContent:"center"},avatarText:{color:theme.secondary,fontWeight:"900"},name:{color:theme.text,fontWeight:"800"},handle:{color:theme.muted,fontSize:11,marginTop:3},start:{color:theme.secondary,fontWeight:"800"},row:{flexDirection:"row",alignItems:"center",gap:12,paddingVertical:13,borderBottomWidth:1,borderBottomColor:theme.border},preview:{color:theme.muted,fontSize:12,marginTop:4},empty:{alignItems:"center",padding:28,gap:12},emptyText:{color:theme.muted,textAlign:"center",lineHeight:21}});
