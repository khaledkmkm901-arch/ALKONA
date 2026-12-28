import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../../src/theme";
export default function ProfileScreen() {
 return <View style={s.page}><View style={s.avatar}><Ionicons name="person" size={38} color="#fff"/></View><Text style={s.title}>ملفك الشخصي</Text><Text style={s.desc}>أنشئ حساب ALKONA لإضافة صورتك واسمك ومعلوماتك ومتابعيك.</Text><View style={s.stats}><View><Text style={s.num}>0</Text><Text style={s.label}>المتابعون</Text></View><View><Text style={s.num}>0</Text><Text style={s.label}>يتابعهم</Text></View><View><Text style={s.num}>0</Text><Text style={s.label}>المنشورات</Text></View></View></View>
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:theme.background,alignItems:"center",padding:25,paddingTop:65},avatar:{width:92,height:92,borderRadius:46,backgroundColor:theme.surfaceAlt,alignItems:"center",justifyContent:"center",borderWidth:2,borderColor:theme.secondary},title:{color:theme.text,fontSize:22,fontWeight:"900",marginTop:18},desc:{color:theme.muted,textAlign:"center",lineHeight:22,marginTop:9,maxWidth:290},stats:{flexDirection:"row",justifyContent:"space-around",width:"100%",backgroundColor:theme.surface,borderRadius:16,padding:20,marginTop:30},num:{color:theme.text,fontWeight:"900",fontSize:19,textAlign:"center"},label:{color:theme.muted,fontSize:11,marginTop:5}});
