import { View, Text, TextInput, ScrollView, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../../src/theme";
export default function DiscoverScreen() {
  return <ScrollView style={s.page} contentContainerStyle={s.content}>
    <Text style={s.title}>اكتشف</Text><Text style={s.sub}>اعثر على محتوى وأشخاص جدد</Text>
    <View style={s.search}><Ionicons name="search" size={20} color={theme.muted}/><TextInput placeholder="ابحث عن أشخاص أو مواضيع" placeholderTextColor={theme.muted} style={s.input}/></View>
    <Text style={s.heading}>مواضيع رائجة</Text>
    {["السفر والمغامرات","التقنية والابتكار","الفن والإبداع","الرياضة","الطبخ"].map((x,i)=><View key={x} style={s.row}><View style={s.number}><Text style={s.numberText}>{i+1}</Text></View><Text style={s.rowText}>{x}</Text><Ionicons name="chevron-back" color={theme.muted}/></View>)}
    <Text style={s.note}>سيتم توصيل البحث والاقتراحات بمحتوى المجتمع بعد إعداد الخادم.</Text>
  </ScrollView>
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:theme.background},content:{padding:20,paddingTop:28},title:{fontSize:27,fontWeight:"900",color:theme.text},sub:{color:theme.muted,marginTop:5,marginBottom:20},search:{flexDirection:"row",alignItems:"center",gap:10,backgroundColor:theme.surface,paddingHorizontal:14,borderRadius:14,height:52,borderWidth:1,borderColor:theme.border},input:{flex:1,color:theme.text,textAlign:"right"},heading:{color:theme.text,fontSize:17,fontWeight:"800",marginTop:28,marginBottom:12},row:{flexDirection:"row",alignItems:"center",gap:12,backgroundColor:theme.surface,padding:14,borderRadius:14,marginBottom:9},number:{width:30,height:30,borderRadius:10,backgroundColor:theme.surfaceAlt,alignItems:"center",justifyContent:"center"},numberText:{color:theme.secondary,fontWeight:"800"},rowText:{flex:1,color:theme.text,fontWeight:"600"},note:{color:theme.muted,fontSize:12,lineHeight:20,marginTop:18}});
