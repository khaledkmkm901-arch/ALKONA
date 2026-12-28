import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../../src/theme";
export default function MessagesScreen() {
 return <View style={s.page}><Ionicons name="chatbubbles-outline" size={54} color={theme.secondary}/><Text style={s.title}>الرسائل</Text><Text style={s.desc}>ستظهر محادثاتك هنا بعد إنشاء الحساب وربط خدمة الرسائل الآمنة.</Text></View>
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:theme.background,alignItems:"center",justifyContent:"center",padding:35},title:{color:theme.text,fontSize:23,fontWeight:"800",marginTop:18},desc:{color:theme.muted,textAlign:"center",lineHeight:23,marginTop:10}});
