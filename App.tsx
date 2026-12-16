import React, { useMemo, useState } from "react";
import { Alert, FlatList, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut, User } from "firebase/auth";
import { auth, firebaseConfigured } from "./mobile/src/firebase";
import { useAppStore } from "./mobile/src/store";
import { chooseProfilePhoto, readLocation, scheduleReminder } from "./mobile/src/device";

type Screen = "Home" | "Habits" | "Tools" | "Profile";
const C = { ink: "#20243A", muted: "#81899A", purple: "#6750D8", bg: "#F5F6FB", white: "#FFFFFF", line: "#E8EAF1", green: "#16845B" };

function AuthGate({ onDemo }: { onDemo: () => void }) {
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [register, setRegister] = useState(false);
  async function submit() {
    if (!auth) { Alert.alert("Firebase not configured", "Add your Firebase settings to .env to enable cloud sign-in. You can continue in demo mode."); return; }
    try { if (register) await createUserWithEmailAndPassword(auth, email.trim(), password); else await signInWithEmailAndPassword(auth, email.trim(), password); }
    catch (e) { Alert.alert("Sign-in error", e instanceof Error ? e.message : "Please try again."); }
  }
  return <View style={s.auth}>
    <Text style={s.logo}>✦</Text><Text style={s.authTitle}>FounderFit</Text><Text style={s.sub}>Small habits. Stronger days.</Text>
    <View style={s.panel}><Text style={s.section}>{register ? "Create your account" : "Welcome back"}</Text>
      <TextInput style={s.input} placeholder="Email address" autoCapitalize="none" value={email} onChangeText={setEmail}/>
      <TextInput style={s.input} placeholder="Password (6+ characters)" secureTextEntry value={password} onChangeText={setPassword}/>
      <TouchableOpacity style={s.primary} onPress={submit}><Text style={s.primaryText}>{register ? "Create account" : "Sign in with Firebase"}</Text></TouchableOpacity>
      <TouchableOpacity onPress={() => setRegister(!register)}><Text style={s.link}>{register ? "Already registered? Sign in" : "Create a new account"}</Text></TouchableOpacity>
      <TouchableOpacity style={s.secondary} onPress={onDemo}><Text style={s.secondaryText}>Continue in demo mode</Text></TouchableOpacity>
      {!firebaseConfigured && <Text style={s.help}>Firebase setup is optional for the local demo. Configure .env to enable cloud authentication.</Text>}
    </View>
  </View>;
}

function Home({ go }: { go: (screen: Screen) => void }) {
  const habits = useAppStore((x) => x.habits);
  const done = habits.filter((h) => h.done).length;
  return <ScrollView>
    <Text style={s.eyebrow}>YOUR PERSONAL WELLNESS SPACE</Text><Text style={s.hero}>Build habits that{'\n'}move you forward.</Text>
    <Text style={s.sub}>A simple daily plan for a healthier, more focused you.</Text>
    <View style={s.progress}><Text style={s.progressLabel}>TODAY'S PROGRESS</Text><Text style={s.progressNum}>{done} <Text style={s.progressSmall}>of {habits.length} habits completed</Text></Text><View style={s.track}><View style={[s.fill, { width: `${habits.length ? done / habits.length * 100 : 0}%` }]}/></View></View>
    <Text style={s.section}>Your daily habits</Text>
    {habits.slice(0,3).map(h => <View key={h.id} style={s.habit}><Text style={{color:h.done?C.green:C.purple,fontSize:18}}>{h.done?"✓":"○"}</Text><Text style={s.habitText}>{h.title}</Text></View>)}
    <TouchableOpacity style={s.primary} onPress={() => go("Habits")}><Text style={s.primaryText}>Manage my habits</Text></TouchableOpacity>
    <View style={s.tip}><Text style={s.tipTitle}>A little reminder</Text><Text style={s.body}>Consistency beats intensity. Start with one small action and repeat it.</Text></View>
  </ScrollView>;
}

function Habits() {
  const habits = useAppStore((x) => x.habits); const add = useAppStore((x) => x.addHabit); const toggle = useAppStore((x) => x.toggleHabit); const remove = useAppStore((x) => x.removeHabit);
  const [title,setTitle] = useState("");
  return <View style={{flex:1}}><Text style={s.pageTitle}>Daily habits</Text><Text style={s.sub}>Create a routine you can keep.</Text>
    <View style={s.addRow}><TextInput style={[s.input,{flex:1,marginBottom:0}]} placeholder="Add a new habit..." value={title} onChangeText={setTitle}/><TouchableOpacity style={s.addBtn} onPress={()=>{if(title.trim()){add(title.trim());setTitle("");}}}><Text style={s.addBtnText}>+</Text></TouchableOpacity></View>
    <FlatList data={habits} keyExtractor={x=>x.id} contentContainerStyle={{paddingBottom:20}} renderItem={({item})=><View style={s.habitCard}><TouchableOpacity onPress={()=>toggle(item.id)} style={[s.tick,item.done&&s.tickDone]}><Text style={{color:"#fff"}}>{item.done?"✓":""}</Text></TouchableOpacity><Text style={[s.habitText,{flex:1,textDecorationLine:item.done?"line-through":"none",color:item.done?C.muted:C.ink}]}>{item.title}</Text><TouchableOpacity onPress={()=>remove(item.id)}><Text style={{color:"#C84B62",fontSize:20}}>×</Text></TouchableOpacity></View>}/></View>;
}

function Tools() {
  const [location,setLocation] = useState("Not checked yet"); const [photo,setPhoto] = useState("No photo selected");
  async function run(fn:()=>Promise<any>, success:(x:any)=>void) { try { const result=await fn(); if(result!==null) success(result); } catch(e) { Alert.alert("Device feature",e instanceof Error?e.message:"Feature unavailable."); } }
  return <ScrollView><Text style={s.pageTitle}>Device tools</Text><Text style={s.sub}>Explore native phone capabilities with permission.</Text>
    <View style={s.panel}><Text style={s.toolIcon}>📍</Text><Text style={s.section}>Location</Text><Text style={s.body}>Request foreground permission and read your current coordinates.</Text><Text style={s.value}>{location}</Text><TouchableOpacity style={s.secondary} onPress={()=>run(readLocation,setLocation)}><Text style={s.secondaryText}>Get my location</Text></TouchableOpacity></View>
    <View style={s.panel}><Text style={s.toolIcon}>📷</Text><Text style={s.section}>Camera & gallery</Text><Text style={s.body}>Choose a profile image from your library or take a new photo.</Text><Text style={s.value}>{photo}</Text><View style={s.row}><TouchableOpacity style={s.secondary} onPress={()=>run(()=>chooseProfilePhoto(false),x=>setPhoto(x))}><Text style={s.secondaryText}>Choose photo</Text></TouchableOpacity><TouchableOpacity style={s.secondary} onPress={()=>run(()=>chooseProfilePhoto(true),x=>setPhoto(x))}><Text style={s.secondaryText}>Take photo</Text></TouchableOpacity></View></View>
    <View style={s.panel}><Text style={s.toolIcon}>🔔</Text><Text style={s.section}>Reminders</Text><Text style={s.body}>Schedule a local notification on this device.</Text><TouchableOpacity style={s.primary} onPress={()=>run(scheduleReminder,()=>Alert.alert("Reminder scheduled","Check your device notifications."))}><Text style={s.primaryText}>Send test reminder</Text></TouchableOpacity></View>
  </ScrollView>;
}

function Profile({ user, demo, onSignOut }: { user: User|null; demo:boolean; onSignOut:()=>void }) {
  return <View><Text style={s.pageTitle}>Profile & settings</Text><View style={s.panel}><Text style={s.logo}>✦</Text><Text style={s.section}>FounderFit</Text><Text style={s.body}>{user?.email ?? (demo?"Demo account":"Not signed in")}</Text><Text style={s.value}>Authentication: {user?"Firebase cloud auth":demo?"Local demo mode":"Guest"}</Text><TouchableOpacity style={s.secondary} onPress={onSignOut}><Text style={s.secondaryText}>{user?"Sign out":"Back to sign in"}</Text></TouchableOpacity></View><Text style={s.help}>Prototype note: habit data is saved locally on this device. Firebase is used for optional account authentication; cloud habit sync is not included.</Text></View>;
}

export default function App() {
  const [user,setUser] = useState<User|null>(null); const [checked,setChecked] = useState(false); const [demo,setDemo] = useState(false); const [screen,setScreen] = useState<Screen>("Home");
  React.useEffect(()=>{ if(!auth){setChecked(true);return;} return onAuthStateChanged(auth,u=>{setUser(u);setChecked(true);}); },[]);
  const screens = useMemo(()=>["Home","Habits","Tools","Profile"] as Screen[],[]);
  if(!checked) return <SafeAreaView style={s.safe}><Text style={s.sub}>Loading…</Text></SafeAreaView>;
  if(!user&&!demo) return <SafeAreaView style={s.safe}><ExpoStatusBar style="dark"/><AuthGate onDemo={()=>setDemo(true)}/></SafeAreaView>;
  return <SafeAreaView style={s.safe}><StatusBar barStyle="dark-content"/><ExpoStatusBar style="dark"/>
    <View style={s.top}><View><Text style={s.brand}>FounderFit</Text><Text style={s.brandSub}>WELLNESS, ONE DAY AT A TIME</Text></View><Text style={s.avatar}>✦</Text></View>
    <View style={{flex:1,paddingHorizontal:19,paddingTop:18}}>
      {screen==="Home"?<Home go={setScreen}/>:screen==="Habits"?<Habits/>:screen==="Tools"?<Tools/>:<Profile user={user} demo={demo} onSignOut={()=>{if(auth&&user)signOut(auth);setUser(null);setDemo(false);}}/>}
    </View>
    <View style={s.nav}>{screens.map(x=><TouchableOpacity key={x} style={s.navItem} onPress={()=>setScreen(x)}><Text style={[s.navIcon,screen===x&&s.active]}>{x==="Home"?"⌂":x==="Habits"?"✓":x==="Tools"?"⚙":"◉"}</Text><Text style={[s.navText,screen===x&&s.active]}>{x}</Text></TouchableOpacity>)}</View>
  </SafeAreaView>;
}

const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:C.bg}, top:{backgroundColor:"#fff",paddingHorizontal:20,paddingVertical:13,borderBottomWidth:1,borderColor:C.line,flexDirection:"row",justifyContent:"space-between",alignItems:"center"},brand:{fontSize:21,fontWeight:"900",color:C.ink},brandSub:{fontSize:8,color:C.muted,fontWeight:"800",letterSpacing:1.2,marginTop:2},avatar:{width:37,height:37,borderRadius:13,backgroundColor:"#F0EDFF",textAlign:"center",textAlignVertical:"center",color:C.purple,fontSize:22},auth:{flex:1,justifyContent:"center",padding:24},logo:{fontSize:38,color:C.purple,textAlign:"center"},authTitle:{fontSize:30,fontWeight:"900",color:C.ink,textAlign:"center"},sub:{color:C.muted,fontSize:12,lineHeight:18,marginTop:5,marginBottom:16},authTitleDummy:{},panel:{backgroundColor:"#fff",padding:18,borderRadius:18,borderWidth:1,borderColor:C.line,marginTop:14,marginBottom:14},input:{backgroundColor:"#F8F9FC",borderColor:C.line,borderWidth:1,borderRadius:11,paddingHorizontal:13,paddingVertical:12,marginBottom:10,color:C.ink,fontSize:13},primary:{backgroundColor:C.purple,padding:14,borderRadius:11,alignItems:"center",marginTop:12},primaryText:{color:"#fff",fontWeight:"900",fontSize:12},secondary:{borderWidth:1,borderColor:"#D9D3FF",padding:12,borderRadius:11,alignItems:"center",marginTop:10},secondaryText:{color:C.purple,fontWeight:"800",fontSize:11},link:{textAlign:"center",color:C.purple,fontWeight:"700",padding:14,fontSize:11},help:{fontSize:10,color:C.muted,lineHeight:15,marginTop:10},eyebrow:{color:C.purple,fontSize:9,fontWeight:"900",letterSpacing:1.4,marginBottom:8},hero:{fontSize:29,lineHeight:34,fontWeight:"900",color:C.ink,letterSpacing:-.7},progress:{backgroundColor:C.ink,borderRadius:17,padding:17,marginVertical:20},progressLabel:{color:"#C7CBE0",fontSize:9,fontWeight:"900",letterSpacing:1},progressNum:{color:"#fff",fontSize:27,fontWeight:"900",marginTop:8},progressSmall:{fontSize:11,color:"#C7CBE0",fontWeight:"500"},track:{height:7,backgroundColor:"#41465F",borderRadius:9,marginTop:12,overflow:"hidden"},fill:{height:7,backgroundColor:"#A99BFF",borderRadius:9},section:{fontSize:16,fontWeight:"900",color:C.ink,marginBottom:8},habit:{backgroundColor:"#fff",padding:13,borderRadius:12,marginTop:8,flexDirection:"row",alignItems:"center",gap:10,borderWidth:1,borderColor:C.line},habitText:{fontSize:12,fontWeight:"700",color:C.ink},tip:{backgroundColor:"#F0EDFF",padding:15,borderRadius:14,marginTop:17},tipTitle:{fontWeight:"900",color:C.purple,fontSize:12,marginBottom:4},body:{fontSize:11,color:C.muted,lineHeight:17,marginTop:4},pageTitle:{fontSize:26,fontWeight:"900",color:C.ink,marginTop:5},addRow:{flexDirection:"row",gap:8,marginTop:15,marginBottom:10},addBtn:{backgroundColor:C.purple,width:47,borderRadius:11,alignItems:"center",justifyContent:"center"},addBtnText:{fontSize:25,color:"#fff"},habitCard:{backgroundColor:"#fff",borderWidth:1,borderColor:C.line,padding:13,borderRadius:13,marginBottom:8,flexDirection:"row",alignItems:"center",gap:11},tick:{width:23,height:23,borderWidth:1.5,borderColor:"#C9CEDB",borderRadius:7,alignItems:"center",justifyContent:"center"},tickDone:{backgroundColor:C.green,borderColor:C.green},toolIcon:{fontSize:26,marginBottom:7},value:{fontSize:11,color:C.purple,fontWeight:"800",marginTop:10},row:{flexDirection:"row",gap:8},nav:{flexDirection:"row",backgroundColor:"#fff",borderTopWidth:1,borderColor:C.line,paddingVertical:9},navItem:{flex:1,alignItems:"center",gap:3},navIcon:{fontSize:18,color:"#9AA1B0"},navText:{fontSize:9,color:"#9AA1B0",fontWeight:"800"},active:{color:C.purple}
});
