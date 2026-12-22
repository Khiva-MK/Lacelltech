import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { renderSite } from "./scripts/render.mjs";

const root = join(process.cwd(), "site");
const publicRoot = join(process.cwd(), "public");
const port = Number(process.env.PORT || 4173);
const types = {".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".jpg":"image/jpeg",".jpeg":"image/jpeg",".png":"image/png",".svg":"image/svg+xml",".ico":"image/x-icon",".json":"application/json",".mp4":"video/mp4",".gif":"image/gif"};
createServer(async (req,res)=>{
  try {
    const pathname = decodeURIComponent(new URL(req.url || "/", "http://localhost").pathname);
    if (pathname === "/styles.css") {
      const css=await readFile(join(root,"visual.css"))+"\n"+await readFile(join(root,"visual-final.css"));
      res.writeHead(200,{ "Content-Type":"text/css; charset=utf-8","X-Robots-Tag":"noindex, nofollow","Cache-Control":"no-cache" });
      res.end(css); return;
    }
    let file = pathname === "/" ? "index.html" : normalize(pathname).replace(/^[/\\]+/,"").replace(/\\/g,"/");
    const isAsset = file.startsWith("assets/");
    if (!extname(file) && !isAsset) file += ".html";
    if (!isAsset) {
      const rendered = await renderSite(); // re-reads content/ on every request, so edits show on refresh
      if (file in rendered) {
        res.writeHead(200,{ "Content-Type": types[extname(file)] || "text/plain; charset=utf-8","X-Robots-Tag":"noindex, nofollow","Cache-Control":"no-cache" });
        res.end(rendered[file]); return;
      }
    }
    const base = isAsset ? publicRoot : root;
    const target = join(base,file);
    if (!target.startsWith(base)) throw new Error("Invalid path");
    const info = await stat(target); if (!info.isFile()) throw new Error("Not found");
    res.writeHead(200,{ "Content-Type": types[extname(target)] || "application/octet-stream","X-Robots-Tag":"noindex, nofollow","Cache-Control":"no-cache" });
    res.end(await readFile(target));
  } catch { res.writeHead(404,{ "Content-Type":"text/html; charset=utf-8","X-Robots-Tag":"noindex, nofollow" }); res.end(await readFile(join(root,"404.html")).catch(()=>"<h1>Page not found</h1>")); }
}).listen(port,"0.0.0.0",()=>console.log(`LaCell Tech staging at http://localhost:${port}`));
