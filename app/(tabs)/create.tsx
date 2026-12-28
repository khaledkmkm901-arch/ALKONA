import { useState } from "react";
import { View, Text, Pressable, Alert, StyleSheet, ActivityIndicator } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../../src/theme";
import { supabase } from "../../src/supabase";

export default function CreateScreen() {
  const [busy,setBusy]=useState(false);
  async function uploadAndPublish(asset:ImagePicker.ImagePickerAsset,kind:"image"|"video"){
    setBusy(true);
    try{
      const {data:sessionData}=await supabase.auth.getSession();
      const user=sessionData.session?.user;
      if(!user){Alert.alert("سجّل الدخول","يجب تسجيل الدخول قبل النشر.");return;}
      const extension=(asset.fileName?.split(".").pop() || (kind==="video"?"mp4":"jpg")).toLowerCase();
      const path=user.id+"/"+Date.now()+"."+extension;
      const response=await fetch(asset.uri);
      const blob=await response.blob();
      const contentType=asset.mimeType || (kind==="video"?"video/mp4":"image/jpeg");
      const {error:uploadError}=await supabase.storage.from("alkona-media").upload(path,blob,{contentType,upsert:false});
      if(uploadError)throw uploadError;
      const {data:publicData}=supabase.storage.from("alkona-media").getPublicUrl(path);
      const {data:post,error:postError}=await supabase.from("posts").insert({
        author_id:user.id,body:"",post_type:kind,visibility:"public"
      }).select("id").single();
      if(postError)throw postError;
      const {error:mediaError}=await supabase.from("post_media").insert({
        post_id:post.id,media_url:publicData.publicUrl,media_type:kind
      });
      if(mediaError)throw mediaError;
      Alert.alert("تم النشر","أصبح منشورك متاحاً في ALKONA.");
    }catch(e:any){Alert.alert("تعذر النشر",e?.message||"حدث خطأ أثناء رفع الملف.");}
    finally{setBusy(false);}
  }
  async function chooseVideo(){
    const permission=await ImagePicker.requestMediaLibraryPermissionsAsync();
    if(!permission.granted){Alert.alert("الإذن مطلوب","اسمح للتطبيق بالوصول إلى المعرض لاختيار الفيديو.");return;}
    const result=await ImagePicker.launchImageLibraryAsync({mediaTypes:["videos"],quality:1,videoMaxDuration:180});
    if(!result.canceled)await uploadAndPublish(result.assets[0],"video");
  }
  async function recordVideo(){
    const permission=await ImagePicker.requestCameraPermissionsAsync();
    if(!permission.granted){Alert.alert("الإذن مطلوب","اسمح للتطبيق باستخدام الكاميرا.");return;}
    const result=await ImagePicker.launchCameraAsync({mediaTypes:["videos"],quality:0.8,videoMaxDuration:180});
    if(!result.canceled)await uploadAndPublish(result.assets[0],"video");
  }
  async function takePhoto(){
    const permission=await ImagePicker.requestCameraPermissionsAsync();
    if(!permission.granted){Alert.alert("الإذن مطلوب","اسمح للتطبيق باستخدام الكاميرا.");return;}
    const result=await ImagePicker.launchCameraAsync({mediaTypes:["images"],quality:0.9});
    if(!result.canceled)await uploadAndPublish(result.assets[0],"image");
  }
  return <View style={s.page}>
    <Text style={s.title}>إنشاء محتوى</Text><Text style={s.sub}>اختر كيف تريد مشاركة لحظتك</Text>
    <Pressable style={s.option} disabled={busy} onPress={chooseVideo}><View style={s.icon}><Ionicons name="film-outline" size={27} color={theme.secondary}/></View><View style={s.copy}><Text style={s.name}>فيديو من الهاتف</Text><Text style={s.desc}>اختر مقطعاً من معرضك وانشره</Text></View><Ionicons name="chevron-back" color={theme.muted}/></Pressable>
    <Pressable style={s.option} disabled={busy} onPress={recordVideo}><View style={s.icon}><Ionicons name="videocam-outline" size={27} color={theme.blue}/></View><View style={s.copy}><Text style={s.name}>تسجيل فيديو مباشرة</Text><Text style={s.desc}>صوّر مقطعاً جديداً بالكاميرا</Text></View><Ionicons name="chevron-back" color={theme.muted}/></Pressable>
    <Pressable style={s.option} disabled={busy} onPress={takePhoto}><View style={s.icon}><Ionicons name="camera-outline" size={27} color="#E879F9"/></View><View style={s.copy}><Text style={s.name}>التقاط صورة مباشرة</Text><Text style={s.desc}>استخدم كاميرا الهاتف لالتقاط صورة</Text></View><Ionicons name="chevron-back" color={theme.muted}/></Pressable>
    {busy&&<View style={s.loading}><ActivityIndicator color={theme.secondary}/><Text style={s.loadingText}>جارٍ رفع المحتوى ونشره...</Text></View>}
    <Text style={s.foot}>يُرفع المحتوى إلى مساحة ALKONA الخاصة بالوسائط، ويظهر بعد نجاح النشر.</Text>
  </View>
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:theme.background,padding:20,paddingTop:30},title:{fontSize:26,fontWeight:"900",color:theme.text},sub:{color:theme.muted,marginTop:6,marginBottom:28},option:{flexDirection:"row",alignItems:"center",gap:13,backgroundColor:theme.surface,borderColor:theme.border,borderWidth:1,borderRadius:17,padding:15,marginBottom:13},icon:{width:48,height:48,borderRadius:14,backgroundColor:theme.surfaceAlt,alignItems:"center",justifyContent:"center"},copy:{flex:1},name:{color:theme.text,fontSize:15,fontWeight:"800"},desc:{color:theme.muted,fontSize:11,marginTop:5},loading:{flexDirection:"row",alignItems:"center",justifyContent:"center",gap:10,marginTop:15},loadingText:{color:theme.text},foot:{color:theme.muted,fontSize:12,lineHeight:20,marginTop:22}});
