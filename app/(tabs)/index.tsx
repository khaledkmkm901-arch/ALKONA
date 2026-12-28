import { useState } from "react";
import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../../src/theme";

const stories = ["أنت", "ليان", "آدم", "نور", "سامي"];
const posts = [
  { name: "ليان", handle: "@layan", caption: "لحظات جميلة تستحق أن نشاركها مع العالم ✨", tag: "رحلات" },
  { name: "آدم", handle: "@adam", caption: "ابدأ يومك بشيء تحبه، والباقي سيأتي.", tag: "يوميات" },
];

export default function HomeScreen() {
  const [liked, setLiked] = useState<number[]>([]);
  return (
    <ScrollView style={s.page} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      <View style={s.header}>
        <View><Text style={s.brand}>ALKONA</Text><Text style={s.subtitle}>عالمك، قصتك، مجتمعك</Text></View>
        <Pressable style={s.iconBtn}><Ionicons name="notifications-outline" size={23} color={theme.text}/></Pressable>
      </View>
      <Pressable style={s.live} onPress={() => {}}>
        <View style={s.liveDot}/><Text style={s.liveText}>LIVE</Text><Text style={s.liveHint}>اكتشف البثوث المباشرة</Text><Ionicons name="chevron-back" color="#fff" size={18}/>
      </Pressable>
      <Text style={s.section}>الحالات</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.stories}>
        {stories.map((name, i) => <View key={name} style={s.story}><View style={[s.storyRing, i === 0 && s.addRing]}><Text style={s.avatar}>{i === 0 ? "+" : name[0]}</Text></View><Text style={s.storyName}>{name}</Text></View>)}
      </ScrollView>
      <View style={s.feedHead}><Text style={s.section}>آخر المنشورات</Text><Text style={s.muted}>لك</Text></View>
      {posts.map((post, i) => <View key={post.handle} style={s.post}>
        <View style={s.postHead}><View style={s.avatarSmall}><Text style={s.avatarSmallText}>{post.name[0]}</Text></View><View style={{flex:1}}><Text style={s.name}>{post.name}</Text><Text style={s.handle}>{post.handle}</Text></View><Ionicons name="ellipsis-horizontal" color={theme.muted} size={22}/></View>
        <View style={s.media}><Ionicons name="play-circle-outline" color="#FFFFFFAA" size={54}/><Text style={s.mediaLabel}>مساحة المحتوى</Text></View>
        <Text style={s.caption}>{post.caption}</Text>
        <View style={s.actions}>
          <Pressable style={s.action} onPress={() => setLiked(old => old.includes(i) ? old.filter(x => x !== i) : [...old, i])}><Ionicons name={liked.includes(i) ? "heart" : "heart-outline"} color={liked.includes(i) ? theme.danger : theme.text} size={22}/><Text style={s.actionText}>{liked.includes(i) ? "أعجبك" : "إعجاب"}</Text></Pressable>
          <Pressable style={s.action}><Ionicons name="chatbubble-outline" color={theme.text} size={21}/><Text style={s.actionText}>تعليق</Text></Pressable>
          <Pressable style={s.action}><Ionicons name="share-social-outline" color={theme.text} size={21}/><Text style={s.actionText}>مشاركة</Text></Pressable>
          <View style={{flex:1}}/><Ionicons name="bookmark-outline" color={theme.text} size={21}/>
        </View>
      </View>)}
      <Text style={s.footer}>هذه بداية واجهة ALKONA — المحتوى هنا تجريبي إلى أن نربط الخدمات الحقيقية.</Text>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  page:{flex:1,backgroundColor:theme.background},content:{padding:18,paddingTop:24,paddingBottom:30},
  header:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:20},
  brand:{color:theme.text,fontSize:25,fontWeight:"900",letterSpacing:2},subtitle:{color:theme.muted,fontSize:12,marginTop:3},
  iconBtn:{width:42,height:42,borderRadius:14,backgroundColor:theme.surface,alignItems:"center",justifyContent:"center"},
  live:{backgroundColor:"#552B86",borderRadius:16,padding:14,flexDirection:"row",alignItems:"center",gap:9,marginBottom:24},
  liveDot:{width:8,height:8,borderRadius:4,backgroundColor:"#FF526F"},liveText:{color:"#fff",fontWeight:"900",letterSpacing:1},liveHint:{color:"#F0E8FF",flex:1,fontSize:13},
  section:{color:theme.text,fontSize:17,fontWeight:"800",marginBottom:13},stories:{gap:14,paddingBottom:22},
  story:{alignItems:"center",width:62},storyRing:{width:58,height:58,borderRadius:29,borderWidth:2,borderColor:theme.secondary,alignItems:"center",justifyContent:"center",backgroundColor:theme.surfaceAlt},
  addRing:{borderColor:theme.blue,borderStyle:"dashed"},avatar:{fontSize:22,color:"#fff",fontWeight:"700"},storyName:{color:theme.muted,fontSize:11,marginTop:6},
  feedHead:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},muted:{color:theme.muted,marginBottom:13},
  post:{backgroundColor:theme.surface,borderRadius:18,padding:13,marginBottom:16,borderWidth:1,borderColor:theme.border},
  postHead:{flexDirection:"row",alignItems:"center",gap:10,marginBottom:12},avatarSmall:{width:38,height:38,borderRadius:19,backgroundColor:theme.surfaceAlt,alignItems:"center",justifyContent:"center"},avatarSmallText:{color:"#fff",fontWeight:"800",fontSize:16},
  name:{color:theme.text,fontWeight:"700"},handle:{color:theme.muted,fontSize:11,marginTop:2},
  media:{height:210,borderRadius:13,backgroundColor:"#242039",alignItems:"center",justifyContent:"center",gap:6},mediaLabel:{color:"#C5BED9",fontSize:11},
  caption:{color:theme.text,fontSize:14,lineHeight:22,marginTop:12},actions:{flexDirection:"row",alignItems:"center",gap:18,marginTop:14,paddingTop:12,borderTopWidth:1,borderTopColor:theme.border},
  action:{flexDirection:"row",alignItems:"center",gap:5},actionText:{color:theme.muted,fontSize:11},footer:{color:theme.muted,fontSize:11,textAlign:"center",lineHeight:18,marginTop:4}
});