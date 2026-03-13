import Navbar from "./Navbar";
import Footer from "./Footer";
export default function MainLayout({ children }:{ children:React.ReactNode }) {
  return (
    <div style={{minHeight:"100vh",display:"flex",flexDirection:"column"}}>
      <Navbar/>
      <main style={{flex:1}}>{children}</main>
      <Footer/>
    </div>
  );
}
