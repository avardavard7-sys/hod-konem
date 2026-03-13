"use client";
import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, CheckCircle, Loader, Youtube, X } from "lucide-react";
import { uploadFile } from "@/lib/storage";

interface Props {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  accept?: "image" | "video" | "both";
  folder?: string;
}

// Конвертирует YouTube ссылку → embed URL
export function toYoutubeEmbed(url: string): string | null {
  if (!url) return null;
  const patterns = [
    /youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return "https://www.youtube.com/embed/" + m[1];
  }
  return null;
}

export function isYoutubeUrl(url: string) {
  return !!(url && (url.includes("youtube.com") || url.includes("youtu.be")));
}

export function getYoutubeThumbnail(url: string): string {
  const embed = toYoutubeEmbed(url);
  if (!embed) return "";
  const id = embed.split("/embed/")[1]?.split("?")[0];
  return id ? "https://img.youtube.com/vi/" + id + "/hqdefault.jpg" : "";
}

export default function MediaUpload({ value, onChange, label = "Медиафайл", accept = "image", folder = "uploads" }: Props) {
  const [tab, setTab] = useState<"upload"|"url"|"youtube">("upload");
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState("");

  const acceptMap = { image:{"image/*":[]}, video:{"video/*":[]}, both:{"image/*":[],"video/*":[]} };

  const onDrop = useCallback(async (files: File[]) => {
    if (!files[0]) return;
    setUploading(true); setProgress(0);
    try { const url = await uploadFile(files[0], folder, setProgress); onChange(url); }
    catch { alert("Ошибка загрузки"); } finally { setUploading(false); }
  }, [folder, onChange]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: acceptMap[accept], maxFiles: 1, maxSize: 500*1024*1024
  });

  const isYoutube = isYoutubeUrl(value);
  const isVideoFile = !isYoutube && value?.match(/\.(mp4|webm|mov)/i);
  const thumb = isYoutube ? getYoutubeThumbnail(value) : "";

  return (
    <div>
      <p className="text-xs font-medium mb-2" style={{color:"var(--text-muted)"}}>{label}</p>

      {/* ТАБЫ */}
      <div className="flex gap-2 mb-3">
        {(["upload","url","youtube"] as const).map(t => (
          <button key={t} type="button" onClick={() => setTab(t)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={{background:tab===t?t==="youtube"?"#ff0000":"var(--gold)":"var(--bg-secondary)",color:tab===t?"white":"var(--text-secondary)",border:"none",cursor:"pointer"}}>
            {t==="upload" ? "📁 Файл" : t==="url" ? "🔗 URL" : "▶️ YouTube"}
          </button>
        ))}
      </div>

      {/* ФАЙЛ */}
      {tab==="upload" && (
        <div {...getRootProps()} className="rounded-2xl p-5 text-center cursor-pointer"
          style={{border:`2px dashed ${isDragActive?"var(--gold)":"var(--border)"}`,background:isDragActive?"rgba(200,150,12,.05)":"var(--bg-secondary)"}}>
          <input {...getInputProps()}/>
          {uploading ? (
            <div>
              <Loader size={22} className="mx-auto mb-1 animate-spin" style={{color:"var(--gold)"}}/>
              <p className="text-sm font-semibold" style={{color:"var(--gold)"}}>{progress}%</p>
              <div className="mt-2 h-1 rounded-full overflow-hidden" style={{background:"var(--border)"}}>
                <div className="h-full rounded-full" style={{width:`${progress}%`,background:"linear-gradient(90deg,#f0b429,#c8960c)"}}/>
              </div>
            </div>
          ) : (value && !isYoutube) ? (
            <div>
              <CheckCircle size={22} className="mx-auto mb-1" style={{color:"#10b981"}}/>
              <p className="text-xs" style={{color:"#10b981"}}>Загружено!</p>
              <button type="button" onClick={e=>{e.stopPropagation();onChange("");}} className="mt-1 text-xs" style={{color:"#ef4444",background:"none",border:"none",cursor:"pointer"}}>Удалить</button>
            </div>
          ) : (
            <div>
              <Upload size={22} className="mx-auto mb-2" style={{color:"var(--text-muted)",opacity:.5}}/>
              <p className="text-sm" style={{color:"var(--text-muted)"}}>Перетащите или нажмите</p>
              <p className="text-xs mt-0.5" style={{color:"var(--text-muted)",opacity:.5}}>
                {accept==="video"?"Видео до 500MB":accept==="both"?"Фото/видео до 500MB":"Фото"}
              </p>
            </div>
          )}
        </div>
      )}

      {/* URL */}
      {tab==="url" && (
        <div className="flex gap-2">
          <input placeholder="https://example.com/image.jpg" value={urlInput} onChange={e=>setUrlInput(e.target.value)}/>
          <button type="button" onClick={()=>{if(urlInput.startsWith("http")){onChange(urlInput);setUrlInput("");}}}
            className="px-3 py-2 rounded-xl text-sm font-bold" style={{background:"var(--gold)",color:"white",border:"none",cursor:"pointer",whiteSpace:"nowrap"}}>ОК</button>
        </div>
      )}

      {/* YOUTUBE */}
      {tab==="youtube" && (
        <div>
          <div className="flex gap-2 mb-2">
            <div className="relative flex-1">
              <Youtube size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{color:"#ff0000"}}/>
              <input placeholder="https://youtube.com/watch?v=... или youtu.be/..."
                value={urlInput} onChange={e=>setUrlInput(e.target.value)} style={{paddingLeft:"34px"}}/>
            </div>
            <button type="button"
              onClick={()=>{
                const embed = toYoutubeEmbed(urlInput);
                if(embed){onChange(urlInput);setUrlInput("");}
                else alert("Неверная YouTube ссылка!\nПример: https://youtube.com/watch?v=dQw4w9WgXcQ");
              }}
              className="px-3 py-2 rounded-xl text-sm font-bold"
              style={{background:"#ff0000",color:"white",border:"none",cursor:"pointer",whiteSpace:"nowrap"}}>
              Добавить
            </button>
          </div>
          <p className="text-xs" style={{color:"var(--text-muted)"}}>
            ✓ youtube.com/watch?v=ID &nbsp; ✓ youtu.be/ID &nbsp; ✓ youtube.com/shorts/ID
          </p>
        </div>
      )}

      {/* ПРЕВЬЮ */}
      {value && (
        <div className="mt-3 rounded-xl overflow-hidden relative" style={{border:"1px solid var(--border)"}}>
          {isYoutube ? (
            <div style={{position:"relative",height:"120px",background:"#000"}}>
              {thumb
                ? <img src={thumb} alt="" style={{width:"100%",height:"100%",objectFit:"cover",opacity:.85}}/>
                : <div style={{width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center",background:"#111"}}>
                    <Youtube size={40} style={{color:"#ff0000"}}/>
                  </div>
              }
              <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(0,0,0,.25)"}}>
                <div style={{width:"42px",height:"42px",borderRadius:"50%",background:"#ff0000",display:"flex",alignItems:"center",justifyContent:"center"}}>
                  <span style={{color:"white",fontSize:"16px",marginLeft:"3px"}}>▶</span>
                </div>
              </div>
              <div style={{position:"absolute",bottom:"7px",left:"8px",display:"flex",alignItems:"center",gap:"4px",
                padding:"2px 8px",borderRadius:"6px",background:"rgba(0,0,0,.75)",fontSize:"11px",color:"white"}}>
                <Youtube size={10} style={{color:"#ff0000"}}/> YouTube
              </div>
            </div>
          ) : isVideoFile ? (
            <video src={value} style={{width:"100%",height:"100px",objectFit:"cover"}}/>
          ) : (
            <img src={value} alt="" style={{width:"100%",height:"100px",objectFit:"cover"}}/>
          )}
          <button type="button" onClick={()=>onChange("")}
            className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center"
            style={{background:"rgba(0,0,0,.7)",border:"none",cursor:"pointer",color:"white"}}>
            <X size={12}/>
          </button>
        </div>
      )}
    </div>
  );
}
