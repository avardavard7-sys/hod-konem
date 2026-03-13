"use client";
import { createContext, useContext, useEffect, useState } from "react";
type T="light"|"dark";
const C=createContext<{theme:T;toggle:()=>void}>({theme:"dark",toggle:()=>{}});
export function ThemeProvider({children}:{children:React.ReactNode}){
  const [theme,setTheme]=useState<T>("dark");
  const [m,setM]=useState(false);
  useEffect(()=>{
    setM(true);
    const s=(localStorage.getItem("theme") as T)||"dark";
    setTheme(s);
    document.documentElement.setAttribute("data-theme",s);
  },[]);
  const toggle=()=>{
    const n=theme==="dark"?"light":"dark";
    setTheme(n);
    document.documentElement.setAttribute("data-theme",n);
    localStorage.setItem("theme",n);
  };
  if(!m)return <>{children}</>;
  return <C.Provider value={{theme,toggle}}>{children}</C.Provider>;
}
export const useTheme=()=>useContext(C);
