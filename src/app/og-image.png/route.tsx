import {ImageResponse} from "next/og"
import {readFile} from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"
export const dynamic="force-static"
export async function GET(){
 const [font,portrait]=await Promise.all([
 readFile(path.join(process.cwd(),"public/fonts/NotoSans-Bold.ttf")),
 sharp(path.join(process.cwd(),"public/meg.webp")).resize(550).png().toBuffer()
 ])
 return new ImageResponse(<div style={{display:"flex",width:"100%",height:"100%",background:"#f8f7f2",fontFamily:"Noto",color:"#151513",padding:"62px 66px",flexDirection:"column"}}>
 <div style={{display:"flex",fontSize:52,letterSpacing:-3}}><span style={{color:"#ff570f",marginRight:14}}>{"///"}</span>megdev</div>
 <div style={{display:"flex",fontSize:105,lineHeight:1,letterSpacing:-7,marginTop:86}}>Dijitalde</div>
 <div style={{display:"flex",fontSize:105,lineHeight:1,letterSpacing:-7}}><span style={{color:"#ff570f",marginRight:20}}>ses</span> getirin.</div>
 <div style={{display:"flex",fontSize:26,marginTop:55}}>Web tasarımı · Reklam yönetimi · Yazılım</div>
 <div style={{display:"flex",position:"absolute",right:42,bottom:-5,width:485,height:485,background:"#ff570f",borderRadius:250}}/>
 {/* ImageResponse accepts an embedded image, not a Next.js image component. */}
 {/* eslint-disable-next-line @next/next/no-img-element */}
 <img alt="" src={"data:image/png;base64,"+portrait.toString("base64")} width={550} height={550} style={{position:"absolute",width:550,height:550,left:640,top:80}}/>
 </div>,{width:1200,height:630,fonts:[{name:"Noto",data:font,weight:700}]})
}

