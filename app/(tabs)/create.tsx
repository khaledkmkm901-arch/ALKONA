import { useState } from "react";
import { View, Text, Pressable, Alert, StyleSheet, ActivityIndicator } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../../src/theme";
import { supabase } from "../../src/supabase";

const MAX_UPLOAD_BYTES = 100 * 1024 * 1024;
const BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function decodeBase64(value: string): Uint8Array {
  const clean = value.replace(/[^A-Za-z0-9+/]/g, "");
  const output = new Uint8Array(Math.floor((clean.length * 3) / 4));
  let out = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const a = BASE64.indexOf(clean[i] ?? "A");
    const b = BASE64.indexOf(clean[i + 1] ?? "A");
    const c = BASE64.indexOf(clean[i + 2] ?? "A");
    const d = BASE64.indexOf(clean[i + 3] ?? "A");
    const n = (a << 18) | (b << 12) | ((c < 0 ? 0 : c) << 6) | (d < 0 ? 0 : d);
    if (out < output.length) output[out++] = (n >> 16) & 255;
    if (clean[i + 2] !== "=" && out < output.length) output[out++] = (n >> 8) & 255;
    if (clean[i + 3] !== "=" && out < output.length) output[out++] = n & 255;
  }
  return output.subarray(0, out);
}

export default function CreateScreen() {
  const [busy,setBusy]=useState(false);

  async function uploadAndPublish(asset:ImagePicker.ImagePickerAsset,kind:"image"|"video"){
    setBusy(true);
    let uploadedPath: string | null = null;
    try{
      const {data:sessionData,error:sessionError}=await supabase.auth.getSession();
      if(sessionError) throw new Error("تعذر التحقق من جلسة الدخول: "+sessionError.message);
      const user=sessionData.session?.user;
      if(!user){Alert.alert("سجّل الدخول","انتهت جلسة الدخول. سجّل الدخول مجدداً ثم حاول.");return;}

      if(asset.fileSize && asset.fileSize > MAX_UPLOAD_BYTES){
        throw new Error("حجم الملف أكبر من الحد المسموح (100 ميغابايت). اختر فيديو أصغر.");
      }

      const extension=(asset.fileName?.split(".").pop() || (kind==="video"?"mp4":"jpg")).toLowerCase();
      const safeExtension = /^[a-z0-9]{2,5}$/.test(extension) ? extension : (kind==="video"?"mp4":"jpg");
      const path=user.id+"/"+Date.now()+"."+safeExtension;
      const contentType=asset.mimeType || (kind==="video"?"video/mp4":"image/jpeg");

      // React Native's Blob upload can fail on Android. Read the local file as base64
      // and send the decoded bytes, which is supported by Supabase Storage in RN.
      const base64 = await FileSystem.readAsStringAsync(asset.uri, { encoding: FileSystem.EncodingType.Base64 });
      const fileBytes = decodeBase64(base64);
      if(fileBytes.byteLength === 0) throw new Error("تعذر قراءة ملف الفيديو من الهاتف.");
      if(fileBytes.byteLength > MAX_UPLOAD_BYTES) throw new Error("حجم الملف أكبر من الحد المسموح (100 ميغابايت).");

      const {error:uploadError}=await supabase.storage.from("alkona-media").upload(path,fileBytes,{
        contentType,upsert:false,cacheControl:"3600"
      });
      if(uploadError) throw new Error("فشل رفع الملف إلى التخزين: "+uploadError.message);
      uploadedPath = path;

      const {data:publicData}=supabase.storage.from("alkona-media").getPublicUrl(path);
      const {data:post,error:postError}=await supabase.from("posts").insert({
        author_id:user.id,body:"",post_type:kind,visibility:"public"
      }).select("id").single();
      if(postError) throw new Error("تم رفع الملف لكن تعذر إنشاء المنشور: "+postError.message);

      const {error:mediaError}=await supabase.from("post_media").insert({
        post_id:post.id,media_url:publicData.publicUrl,media_type:kind
      });
      if(mediaError){
        await supabase.from("posts").delete().eq("id",post.id);
        throw new Error("تم رفع الملف لكن تعذر ربطه بالمنشور: "+mediaError.message);
      }

      Alert.alert("تم النشر","أصبح منشورك متاحاً في ALKONA.");
    }catch(e:any){
      if(uploadedPath){
        await supabase.storage.from("alkona-media").remove([uploadedPath]);
      }
      Alert.alert("تعذر النشر",e?.message||"حدث خطأ أثناء رفع الملف. حاول مرة أخرى.");
    }finally{setBusy(false);}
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
    {busy&&<View style={s.loading}><ActivityIndicator color={theme.secondary}/><Text style={s.loadingText}>جارٍ تجهيز الفيديو ورفعه ونشره، يرجى عدم إغلاق التطبيق...</Text></View>}
    <Text style={s.foot}>الحد الأقصى لحجم الملف 100 ميغابايت.</Text>
  </View>
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:theme.background,padding:20,paddingTop:30},title:{fontSize:26,fontWeight:"900",color:theme.text},sub:{color:theme.muted,marginTop:6,marginBottom:28},option:{flexDirection:"row",alignItems:"center",gap:13,backgroundColor:theme.surface,borderColor:theme.border,borderWidth:1,borderRadius:17,padding:15,marginBottom:13},icon:{width:48,height:48,borderRadius:14,backgroundColor:theme.surfaceAlt,alignItems:"center",justifyContent:"center"},copy:{flex:1},name:{color:theme.text,fontSize:15,fontWeight:"800"},desc:{color:theme.muted,fontSize:11,marginTop:5},loading:{flexDirection:"row",alignItems:"center",justifyContent:"center",gap:10,marginTop:15},loadingText:{color:theme.text,flexShrink:1},foot:{color:theme.muted,fontSize:12,lineHeight:20,marginTop:22}});
