import { useState } from "react";
import { View, Text, Pressable, Alert, StyleSheet } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../../src/theme";
export default function CreateScreen() {
  const [selected, setSelected] = useState("");
  async function chooseVideo() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) { Alert.alert("الإذن مطلوب","اسمح للتطبيق بالوصول إلى المعرض لاختيار الفيديو."); return; }
    const result = await ImagePicker.launchImageLibraryAsync({mediaTypes:["videos"],quality:1});
    if (!result.canceled) setSelected("تم اختيار فيديو من الهاتف");
  }
  async function choosePhoto() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) { Alert.alert("الإذن مطلوب","اسمح للتطبيق بالوصول إلى المعرض لاختيار الصورة."); return; }
    const result = await ImagePicker.launchImageLibraryAsync({mediaTypes:["images"],quality:1});
    if (!result.canceled) setSelected("تم اختيار صورة من الهاتف");
  }
  return <View style={s.page}><Text style={s.title}>إنشاء محتوى</Text><Text style={s.sub}>اختر كيف تريد مشاركة لحظتك</Text>
    <Pressable style={s.option} onPress={chooseVideo}><View style={s.icon}><Ionicons name="film-outline" size={27} color={theme.secondary}/></View><View style={s.copy}><Text style={s.name}>فيديو من الهاتف</Text><Text style={s.desc}>اختر مقطعاً من معرضك</Text></View><Ionicons name="chevron-back" color={theme.muted}/></Pressable>
    <Pressable style={s.option} onPress={()=>Alert.alert("الكاميرا","سيتم تفعيل التصوير المباشر بعد إضافة وحدة الكاميرا واختبار أذوناتها.")}><View style={s.icon}><Ionicons name="videocam-outline" size={27} color={theme.blue}/></View><View style={s.copy}><Text style={s.name}>تسجيل فيديو مباشرة</Text><Text style={s.desc}>التقط فيديو جديداً بالكاميرا</Text></View><Ionicons name="chevron-back" color={theme.muted}/></Pressable>
    <Pressable style={s.option} onPress={choosePhoto}><View style={s.icon}><Ionicons name="camera-outline" size={27} color="#E879F9"/></View><View style={s.copy}><Text style={s.name}>التقاط أو اختيار صورة</Text><Text style={s.desc}>شارك صورة من هاتفك</Text></View><Ionicons name="chevron-back" color={theme.muted}/></Pressable>
    {!!selected && <Text style={s.selected}>{selected}. لم يتم رفعه أو نشره بعد.</Text>}
    <Text style={s.foot}>رفع الملفات والنشر يحتاجان إلى إعداد التخزين والحسابات والخادم.</Text>
  </View>
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:theme.background,padding:20,paddingTop:30},title:{fontSize:26,fontWeight:"900",color:theme.text},sub:{color:theme.muted,marginTop:6,marginBottom:28},option:{flexDirection:"row",alignItems:"center",gap:13,backgroundColor:theme.surface,borderColor:theme.border,borderWidth:1,borderRadius:17,padding:15,marginBottom:13},icon:{width:48,height:48,borderRadius:14,backgroundColor:theme.surfaceAlt,alignItems:"center",justifyContent:"center"},copy:{flex:1},name:{color:theme.text,fontSize:15,fontWeight:"800"},desc:{color:theme.muted,fontSize:11,marginTop:5},selected:{color:"#A7F3D0",marginTop:10},foot:{color:theme.muted,fontSize:12,lineHeight:20,marginTop:22}});
