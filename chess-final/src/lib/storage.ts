import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { storage } from "./firebase";
import { v4 as uuid } from "uuid";

export async function uploadFile(file:File, folder="uploads", onProgress?:(p:number)=>void):Promise<string> {
  const ext=file.name.split(".").pop();
  const r=ref(storage,`${folder}/${uuid()}.${ext}`);
  return new Promise((res,rej)=>{
    const t=uploadBytesResumable(r,file);
    t.on("state_changed",s=>onProgress&&onProgress(Math.round(s.bytesTransferred/s.totalBytes*100)),rej,
      async()=>res(await getDownloadURL(t.snapshot.ref)));
  });
}
