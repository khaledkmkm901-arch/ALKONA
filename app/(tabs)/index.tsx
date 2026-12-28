import { useCallback, useEffect, useState } from "react";
import { View, Text, ScrollView, Pressable, StyleSheet, Image, RefreshControl, ActivityIndicator, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { theme } from "../../src/theme";
import { supabase } from "../../src/supabase";

type FeedPost = {
  id: string; body: string; post_type: string; created_at: string;
  profiles: any; post_media: any[]; post_likes: {user_id:string}[];
};

export default function HomeScreen() {
  const [posts,setPosts]=useState<FeedPost[]>([]);
  const [userId,setUserId]=useState<string|null>(null);
  const [loading,setLoading]=useState(true);
  const [refreshing,setRefreshing]=useState(false);
  const [busyLike,setBusyLike]=useState<string|null>(null);

  const load = useCallback(async () => {
    const {data:sessionData}=await supabase.auth.getSession();
    setUserId(sessionData.session?.user.id ?? null);
    const {data,error}=await supabase.from("posts")
      .select("id,body,post_type,created_at,profiles!posts_author_id_fkey(username,display_name,avatar_url),post_media(media_url,media_type,thumbnail_url),post_likes(user_id)")
      .eq("visibility","public").order("created_at",{ascending:false}).limit(30);
    if(error){Alert.alert("تعذر تحميل المنشورات",error.message);}
    else setPosts((data ?? []) as unknown as FeedPost[]);
    setLoading(false);
  },[]);

  useEffect(()=>{load();},[load]);
  async function toggleLike(post:FeedPost){
    if(!userId){Alert.alert("سجّل الدخول","يجب تسجيل الدخول للتفاعل.");return;}
    setBusyLike(post.id);
    const liked=post.post_likes?.some(x=>x.user_id===userId);
    const result=liked
      ? await supabase.from("post_likes").delete().eq("post_id",post.id).eq("user_id",userId)
      : await supabase.from("post_likes").insert({post_id:post.id,user_id:userId});
    if(result.error) Alert.alert("تعذر تحديث الإعجاب",result.error.message);
    else await load();
    setBusyLike(null);
  }

  return (
    <ScrollView style={s.page} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async()=>{setRefreshing(true);await load();setRefreshing(false);}} tintColor={theme.secondary}/>}>
      <View style={s.header}>
        <View><Text style={s.brand}>ALKONA</Text><Text style={s.subtitle}>عالمك، قصتك، مجتمعك</Text></View>
        <Pressable style={s.iconBtn} onPress={()=>Alert.alert("الإشعارات","سيتم عرض إشعارات حسابك هنا.")}><Ionicons name="notifications-outline" size={23} color={theme.text}/></Pressable>
      </View>
      <Pressable style={s.live} onPress={()=>Alert.alert("البث المباشر","واجهة البث موجودة ضمن خطة التطوير، لكن مزود الفيديو المباشر لم يُربط بعد.")}>
        <View style={s.liveDot}/><Text style={s.liveText}>LIVE</Text><Text style={s.liveHint}>اكتشف البثوث المباشرة</Text><Ionicons name="chevron-back" color="#fff" size={18}/>
      </Pressable>
      <Text style={s.section}>الحالات</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.stories}>
        {["أنت","قصص جديدة"].map((name,i)=><View key={name} style={s.story}><View style={[s.storyRing,i===0&&s.addRing]}><Text style={s.avatar}>{i===0?"+":"✦"}</Text></View><Text style={s.storyName}>{name}</Text></View>)}
      </ScrollView>
      <View style={s.feedHead}><Text style={s.section}>آخر المنشورات</Text><Text style={s.muted}>الأحدث</Text></View>
      {loading ? <ActivityIndicator color={theme.secondary} size="large" style={{marginTop:30}}/> :
       posts.length===0 ? <View style={s.empty}><Ionicons name="planet-outline" size={42} color={theme.secondary}/><Text style={s.emptyTitle}>مرحباً بك في ALKONA</Text><Text style={s.emptyText}>لا توجد منشورات عامة بعد. كن أول من يشارك لحظته!</Text></View> :
       posts.map(post=>{
         const profile=Array.isArray(post.profiles)?post.profiles[0]:post.profiles;
         const media=post.post_media?.[0];
         const liked=!!post.post_likes?.some(x=>x.user_id===userId);
         return <View key={post.id} style={s.post}>
           <View style={s.postHead}><View style={s.avatarSmall}>{profile?.avatar_url?<Image source={{uri:profile.avatar_url}} style={s.avatarImg}/>:<Text style={s.avatarSmallText}>{(profile?.display_name||profile?.username||"A").slice(0,1).toUpperCase()}</Text>}</View>
             <View style={{flex:1}}><Text style={s.name}>{profile?.display_name||profile?.username||"عضو ALKONA"}</Text><Text style={s.handle}>@{profile?.username||"alkona"}</Text></View><Ionicons name="ellipsis-horizontal" color={theme.muted} size={22}/>
           </View>
           {media?.media_url ? <View style={s.media}>{media.media_type==="image" ? <Image source={{uri:media.media_url}} style={s.mediaImage} resizeMode="cover"/> : <><Ionicons name="play-circle" color="#fff" size={58}/><Text style={s.mediaLabel}>فيديو</Text></>}</View> : null}
           {!!post.body&&<Text style={s.caption}>{post.body}</Text>}
           <View style={s.actions}>
             <Pressable style={s.action} disabled={busyLike===post.id} onPress={()=>toggleLike(post)}><Ionicons name={liked?"heart":"heart-outline"} color={liked?theme.danger:theme.text} size={22}/><Text style={s.actionText}>{post.post_likes?.length||0}</Text></Pressable>
             <Pressable style={s.action} onPress={()=>router.push({pathname:"/comments/[id]",params:{id:post.id}})}><Ionicons name="chatbubble-outline" color={theme.text} size={21}/><Text style={s.actionText}>تعليق</Text></Pressable>
             <Pressable style={s.action} onPress={()=>Alert.alert("مشاركة","مشاركة المنشور ستتوفر في التحديث التالي.")}><Ionicons name="share-social-outline" color={theme.text} size={21}/></Pressable>
             <View style={{flex:1}}/><Ionicons name="bookmark-outline" color={theme.text} size={21}/>
           </View>
         </View>;
       })}
    </ScrollView>
  );
}
const s=StyleSheet.create({
 page:{flex:1,backgroundColor:theme.background},content:{padding:18,paddingTop:24,paddingBottom:30},
 header:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:20},
 brand:{color:theme.text,fontSize:25,fontWeight:"900",letterSpacing:2},subtitle:{color:theme.muted,fontSize:12,marginTop:3},
 iconBtn:{width:42,height:42,borderRadius:14,backgroundColor:theme.surface,alignItems:"center",justifyContent:"center"},
 live:{backgroundColor:"#552B86",borderRadius:16,padding:14,flexDirection:"row",alignItems:"center",gap:9,marginBottom:24},
 liveDot:{width:8,height:8,borderRadius:4,backgroundColor:"#FF526F"},liveText:{color:"#fff",fontWeight:"900",letterSpacing:1},liveHint:{color:"#F0E8FF",flex:1,fontSize:13},
 section:{color:theme.text,fontSize:17,fontWeight:"800",marginBottom:13},stories:{gap:14,paddingBottom:22},
 story:{alignItems:"center",width:72},storyRing:{width:58,height:58,borderRadius:29,borderWidth:2,borderColor:theme.secondary,alignItems:"center",justifyContent:"center",backgroundColor:theme.surfaceAlt},
 addRing:{borderColor:theme.blue,borderStyle:"dashed"},avatar:{fontSize:22,color:"#fff",fontWeight:"700"},storyName:{color:theme.muted,fontSize:11,marginTop:6},
 feedHead:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},muted:{color:theme.muted,marginBottom:13},
 post:{backgroundColor:theme.surface,borderRadius:18,padding:13,marginBottom:16,borderWidth:1,borderColor:theme.border},
 postHead:{flexDirection:"row",alignItems:"center",gap:10,marginBottom:12},avatarSmall:{width:38,height:38,borderRadius:19,backgroundColor:theme.surfaceAlt,alignItems:"center",justifyContent:"center",overflow:"hidden"},avatarSmallText:{color:"#fff",fontWeight:"800",fontSize:16},avatarImg:{width:38,height:38},
 name:{color:theme.text,fontWeight:"700"},handle:{color:theme.muted,fontSize:11,marginTop:2},
 media:{height:230,borderRadius:13,backgroundColor:"#242039",alignItems:"center",justifyContent:"center",gap:6,overflow:"hidden"},mediaImage:{width:"100%",height:"100%"},mediaLabel:{color:"#C5BED9",fontSize:11},
 caption:{color:theme.text,fontSize:14,lineHeight:22,marginTop:12},actions:{flexDirection:"row",alignItems:"center",gap:18,marginTop:14,paddingTop:12,borderTopWidth:1,borderTopColor:theme.border},
 action:{flexDirection:"row",alignItems:"center",gap:5},actionText:{color:theme.muted,fontSize:11},
 empty:{alignItems:"center",padding:26,backgroundColor:theme.surface,borderRadius:18,borderColor:theme.border,borderWidth:1},emptyTitle:{color:theme.text,fontSize:17,fontWeight:"800",marginTop:12},emptyText:{color:theme.muted,fontSize:12,textAlign:"center",lineHeight:20,marginTop:6}
});
