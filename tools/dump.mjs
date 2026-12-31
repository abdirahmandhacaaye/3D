import pp from"puppeteer-core";import fs from"fs";import path from"path";import{browser,gpuArgs}from"./tools.mjs";
const root=process.cwd(),MT={".js":"text/javascript",".mjs":"text/javascript",".html":"text/html",".json":"application/json"};
const b=await pp.launch({executablePath:browser(),headless:"shell",pipe:true,args:gpuArgs(),protocolTimeout:900000});const p=await b.newPage();
p.on("console",m=>console.log("LOG",m.text().slice(0,300)));p.on("pageerror",e=>console.log("ERR",String(e.stack??e).slice(0,600)));
const c=await p.createCDPSession();c.on("Fetch.requestPaused",async e=>{const u=decodeURIComponent(new URL(e.request.url).pathname);const f=path.join(root,u.startsWith("/mesh/")?u.replace("/mesh/","/bake/")+".bin":u);const ok=f.startsWith(root)&&fs.existsSync(f)&&!fs.statSync(f).isDirectory();await c.send("Fetch.fulfillRequest",ok?{requestId:e.requestId,responseCode:200,responseHeaders:[{name:"content-type",value:MT[path.extname(f)]??"text/plain"}],body:fs.readFileSync(f).toString("base64")}:{requestId:e.requestId,responseCode:404})});
await c.send("Fetch.enable",{patterns:["*/film.html*","*.js*","*.json*","*/mesh/*","*/img/*","*/favicon.ico"].map(urlPattern=>({urlPattern}))});
await p.goto(`http://x.local/film.html?w=64&h=112&q=.3&m=${process.argv[2]}&part=${process.argv[4]??""}`);
await p.waitForFunction("window.DUMP",{timeout:900000,polling:1000});const d=await p.evaluate("window.DUMP");fs.writeFileSync(process.argv[3],d);console.log("written",d.length);await b.close();
