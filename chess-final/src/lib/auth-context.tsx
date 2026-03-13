"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { User, signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, updateProfile } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";

interface Profile { uid:string; email:string; displayName:string; role:string; photoURL?:string; }
interface Ctx { user:User|null; userProfile:Profile|null; loading:boolean;
  login:(e:string,p:string)=>Promise<void>; register:(e:string,p:string,n:string)=>Promise<void>;
  loginWithGoogle:()=>Promise<void>; logout:()=>Promise<void>; }
const Ctx = createContext<Ctx>({} as Ctx);

export function AuthProvider({ children }:{ children:React.ReactNode }) {
  const [user,setUser]=useState<User|null>(null);
  const [userProfile,setUserProfile]=useState<Profile|null>(null);
  const [loading,setLoading]=useState(true);

  useEffect(()=>onAuthStateChanged(auth,async u=>{
    setUser(u);
    if(u){
      try{
        const s=await getDoc(doc(db,"users",u.uid));
        if(s.exists()){setUserProfile(s.data() as Profile);}
        else{
          const p:Profile={uid:u.uid,email:u.email||"",displayName:u.displayName||"",role:"student",photoURL:u.photoURL||""};
          await setDoc(doc(db,"users",u.uid),{...p,createdAt:serverTimestamp()});
          setUserProfile(p);
        }
      }catch{setUserProfile(null);}
    }else setUserProfile(null);
    setLoading(false);
  }),[]);

  return <Ctx.Provider value={{
    user,userProfile,loading,
    login:async(e,p)=>{ await signInWithEmailAndPassword(auth,e,p); },
    register:async(e,p,n)=>{
      const c=await createUserWithEmailAndPassword(auth,e,p);
      await updateProfile(c.user,{displayName:n});
      await setDoc(doc(db,"users",c.user.uid),{uid:c.user.uid,email:e,displayName:n,role:"student",createdAt:serverTimestamp()});
    },
    loginWithGoogle:async()=>{ await signInWithPopup(auth,new GoogleAuthProvider()); },
    logout:async()=>{ await signOut(auth); },
  }}>{children}</Ctx.Provider>;
}
export const useAuth=()=>useContext(Ctx);
