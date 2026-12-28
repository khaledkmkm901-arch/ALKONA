import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../../src/supabase";
import { theme } from "../../src/theme";

type CommentRow = { id:string; body:string; created_at:string; author_id:string; profiles:any };
export default function CommentsScreen(){
 const {id}=useLocalSearchParams<{id:string}>();
 const [rows,setRows]=useState<CommentRow[]>([]);
 const [body,setBody]=useState("");
 const [busy,setBusy]=useState(false);
 const [loading,setLoading]=useState(true);
 const load=useCallback(async()=>{
  if(!id)return;
  const {data,error}=await supabase.from("comments").select("id,body,created_at,author_id,profiles!comments_author_id_fkey(username,display_name,avatar_url)").eq("post_id",id).order("created_at",{ascending:true}).limit(100);
  if(error)Alert.alert("تعذر تحميل التعليقات",error.message);else setRows((data||[]) as unknown as CommentRow[]);
  setLoading(false);
 },[id]);
 useEffect(()=>{load();},[load]);
 async function send(){
  const text=body.trim(); if(!text||!id||busy)return;
  const {data}=await supabase.auth.getUser();
  if(!data.user){Alert.alert("سجّل الدخول","يجب تسجيل الدخول للتعليق.");return;}
  setBusy(true);
  const {error}=await supabase.from("comments").insert({post_id:id,author_id:data.user.id,body:text});
  if(error)Alert.alert("تعذر إرسال التعليق",error.message);
  else{setBody("");await load();}
  setBusy(false);
 }
 return <KeyboardAvoidingView style={s.page} behavior={Platform.OS==="ios"?"padding":undefined}>
  <View style={s.header}><Pressable onPress={()=>router.back()}><Ionicons name="arrow-forward" size={24} color={theme.text}/></Pressable><Text style={s.title}>التعليقات</Text><Text style={s.count}>{rows.length}</Text></View>
  {loading?<ActivityIndicator color={theme.secondary} style={{marginTop:30}}/>:
   <FlatList data={rows} keyExtractor={x=>x.id} contentContainerStyle={s.list} ListEmptyComponent={<View style={s.empty}><Ionicons name="chatbubble-ellipses-outline" size={38} color={theme.secondary}/><Text style={s.emptyText}>لا توجد تعليقات بعد. كن أول من يعلّق.</Text></View>}
    renderItem={({item})=>{const p=Array.isArray(item.profiles)?item.profiles[0]:item.profiles;return <View style={s.comment}><View style={s.avatar}><Text style={s.avatarText}>{(p?.display_name||p?.username||"A").slice(0,1).toUpperCase()}</Text></View><View style={s.commentBody}><Text style={s.name}>{p?.display_name||p?.username||"عضو ALKONA"}</Text><Text style={s.body}>{item.body}</Text><Text style={s.date}>{new Date(item.created_at).toLocaleString("ar")}</Text></View></View>}}/>}
  <View style={s.composer}><TextInput value={body} onChangeText={setBody} placeholder="اكتب تعليقاً..." placeholderTextColor={theme.muted} style={s.input} multiline maxLength={2000}/><Pressable disabled={busy||!body.trim()} onPress={send} style={[s.send,(busy||!body.trim())&&{opacity:.45}]}><Ionicons name="send" size={19} color="#fff"/></Pressable></View>
 </KeyboardAvoidingView>
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:theme.background},header:{height:58,flexDirection:"row",alignItems:"center",gap:15,paddingHorizontal:18,borderBottomWidth:1,borderBottomColor:theme.border},title:{color:theme.text,fontSize:18,fontWeight:"800",flex:1},count:{color:theme.muted},list:{padding:18,flexGrow:1},comment:{flexDirection:"row",gap:11,marginBottom:20},avatar:{width:38,height:38,borderRadius:19,backgroundColor:theme.surfaceAlt,alignItems:"center",justifyContent:"center"},avatarText:{color:theme.secondary,fontWeight:"900"},commentBody:{flex:1,backgroundColor:theme.surface,borderRadius:13,padding:12},name:{color:theme.text,fontWeight:"800",marginBottom:5},body:{color:theme.text,fontSize:14,lineHeight:21},date:{color:theme.muted,fontSize:10,marginTop:7},empty:{flex:1,alignItems:"center",justifyContent:"center",padding:30,gap:12},emptyText:{color:theme.muted,textAlign:"center"},composer:{flexDirection:"row",alignItems:"flex-end",gap:10,padding:12,borderTopWidth:1,borderTopColor:theme.border},input:{flex:1,minHeight:44,maxHeight:110,backgroundColor:theme.surface,color:theme.text,borderRadius:15,paddingHorizontal:14,paddingTop:12,textAlign:"right"},send:{width:44,height:44,borderRadius:14,backgroundColor:theme.primary,alignItems:"center",justifyContent:"center"}});
