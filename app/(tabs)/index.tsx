import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import { Button, FlatList, StyleSheet, Text, TextInput, View } from "react-native";

export default function HomeScreen(){

const [title,setTitle] = useState("");
const [artist,setArtist] = useState("");
const [copies,setCopies] = useState("");

const [cds,setCds] = useState<any[]>([]);
const [borrowed,setBorrowed] = useState<any[]>([]);


// ADD CD
const addCD = () =>{

if(!title || !artist || !copies){
alert("Please fill all fields");
return;
}

const newCD = {
id: Date.now().toString(),
title,
artist,
copies: parseInt(copies)
};

setCds([...cds,newCD]);

setTitle("");
setArtist("");
setCopies("");

};


// BORROW CD
const borrowCD = (id:any)=>{

const updated = cds.map(cd=>{

if(cd.id === id){

if(cd.copies <= 0){
alert("CD not available");
return cd;
}

const borrowDate = new Date();
const dueDate = new Date();

dueDate.setDate(borrowDate.getDate()+7);

setBorrowed([...borrowed,{
...cd,
borrowDate: borrowDate.toDateString(),
dueDate: dueDate.toDateString()
}]);

return {...cd,copies: cd.copies-1};
}

return cd;

});

setCds(updated);

};


// RETURN CD
const returnCD = (item:any)=>{

const today = new Date();
const due = new Date(item.dueDate);

let penalty = 0;

if(today > due){

const diff = Math.floor((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));

penalty = diff * 2;

alert("Penalty: PHP "+penalty);

}

const newBorrowed = borrowed.filter(cd => cd !== item);

setBorrowed(newBorrowed);

const updated = cds.map((cd:any)=>{

if(cd.id === item.id){
return {...cd,copies: cd.copies+1};
}

return cd;

});

setCds(updated);

};


// SAVE DATA
useEffect(()=>{

const saveData = async ()=>{

await AsyncStorage.setItem("cds",JSON.stringify(cds));
await AsyncStorage.setItem("borrowed",JSON.stringify(borrowed));

};

saveData();

},[cds,borrowed]);


// LOAD DATA
useEffect(()=>{

const loadData = async ()=>{

const savedCds = await AsyncStorage.getItem("cds");
const savedBorrowed = await AsyncStorage.getItem("borrowed");

if(savedCds) setCds(JSON.parse(savedCds));
if(savedBorrowed) setBorrowed(JSON.parse(savedBorrowed));

};

loadData();

},[]);


return(

<View style={styles.container}>

<Text style={styles.title}>CD Manager</Text>


<TextInput
placeholder="CD Title"
value={title}
onChangeText={setTitle}
style={styles.input}
/>


<TextInput
placeholder="Artist"
value={artist}
onChangeText={setArtist}
style={styles.input}
/>


<TextInput
placeholder="Copies"
value={copies}
onChangeText={setCopies}
keyboardType="numeric"
style={styles.input}
/>


<Button title="Add CD" onPress={addCD}/>


<Text style={styles.subtitle}>Available CDs</Text>

<FlatList
data={cds}
keyExtractor={(item)=>item.id}
renderItem={({item})=>(
<View style={styles.card}>

<Text style={{color:"#000"}}>{item.title} - {item.artist}</Text>

<Text style={{color:"#000"}}>Copies: {item.copies}</Text>

<Button title="Borrow" onPress={()=>borrowCD(item.id)}/>

</View>
)}
/>


<Text style={styles.subtitle}>Borrowed CDs</Text>

<FlatList
data={borrowed}
keyExtractor={(item,index)=>index.toString()}
renderItem={({item})=>(

<View style={styles.card}>

<Text>{item.title}</Text>

<Text>Borrowed: {item.borrowDate}</Text>

<Text>Due: {item.dueDate}</Text>

<Button title="Return" onPress={()=>returnCD(item)}/>

</View>

)}
/>


</View>

);

}


const styles = StyleSheet.create({

container:{
flex:1,
padding:20,
marginTop:40,
backgroundColor:"#ffffff"
},

title:{
fontSize:26,
fontWeight:"bold",
marginBottom:10,
color:"#000"
},


subtitle:{
marginTop:20,
fontSize:18,
fontWeight:"bold",
color:"#000"
},

input:{
borderWidth:1,
padding:8,
marginTop:5
},

card:{
borderWidth:1,
padding:10,
marginTop:10
}

});