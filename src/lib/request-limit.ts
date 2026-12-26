// Per-process backstop. Distributed deployments should also limit traffic at the edge.
const windows=new Map<string,{until:number;count:number}>()
export function limited(req:Request,scope:string,max:number){
  const now=Date.now()
  const ip=process.env.VERCEL ? req.headers.get("x-vercel-forwarded-for") : null
  const key=scope+":"+(ip||"local")
  if(windows.size>1000)for(const [k,v] of windows)if(v.until<=now)windows.delete(k)
  let state=windows.get(key)
  if(!state||state.until<=now){
    state={until:now+60000,count:0}
    windows.set(key,state)
  }
  return ++state.count>max
}
