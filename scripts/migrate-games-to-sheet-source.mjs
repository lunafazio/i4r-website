// One-time migration: make the sheet the source of truth for game events.
//   - Create each sheet event as a `game-*` doc, carrying over the description
//     from the matching hand-maintained `event-*` doc (sheet has no descriptions).
//   - Delete the old `event-*` docs that the sheet now covers (collapses dupes).
//   - Keep `event-*` docs the sheet does NOT cover (Studio-only events).
// Dry-run by default. Pass --apply to write.
//   GAMES_SHEETS_ID=... node scripts/migrate-games-to-sheet-source.mjs [--apply]
import { config } from "dotenv"; config({ path: ".env.local" })
import { google } from "googleapis"
import { createClient } from "@sanity/client"

const APPLY = process.argv.includes("--apply")
const MONTHS = { jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12 }
const fy = (y) => (y.length === 2 ? `20${y}` : y)
function normDate(raw){const s=(raw||"").replace(/\([^)]*\)/g,"").trim();if(!s)return null;
 let m=/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/.exec(s);if(m)return `${fy(m[3])}-${m[2].padStart(2,"0")}-${m[1].padStart(2,"0")}`;
 m=/^(\d{1,2})\/([A-Za-z]{3,})\/(\d{2}|\d{4})$/.exec(s);if(m){const mo=MONTHS[m[2].slice(0,3).toLowerCase()];if(mo)return `${fy(m[3])}-${String(mo).padStart(2,"0")}-${m[1].padStart(2,"0")}`}
 m=/^([A-Za-z]{3,})\s+(\d{4})$/.exec(s);if(m){const mo=MONTHS[m[1].slice(0,3).toLowerCase()];if(mo)return `${m[2]}-${String(mo).padStart(2,"0")}-01`}return null}
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")
function gameId(title,date){const s=slug(`${title}-${date.slice(0,4)}`).replace(/[^a-zA-Z0-9_.-]/g,"").replace(/^[-.]|[-.]$/g,"");return `game-${s.slice(0,123).replace(/[-.]$/,"")}`}
const key=t=>(t||"").toLowerCase().replace(/replication games?/g,"").replace(/\b(19|20)\d{2}\b/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\b(the|at|of|and|hosted|host|by|games|game|event|meeting|meetings|annual|st|nd|rd|th|s)\b/g," ").replace(/\s+/g," ").trim().split(" ").filter(Boolean).slice(0,3).sort().join(" ")
const normH=h=>h.toLowerCase().replace(/\([^)]*\)/g,"").replace(/\s+/g," ").trim()
const yr=d=>d?d.slice(0,4):null

// existing _id  ->  the sheet event (title+date) it actually corresponds to
const ALIAS = {
  "event-vancouver-cea-2026": { title: "CEA Replication Games", date: "2026-05-28" },
  "event-cand3-montreal-2026": { title: "CAnD3 Coordinate", date: "2026-06-08" },
}

const creds=JSON.parse(process.env.GOOGLE_SHEETS_CREDENTIALS)
const auth=new google.auth.JWT({email:creds.client_email,key:creds.private_key,scopes:["https://www.googleapis.com/auth/spreadsheets.readonly"]})
const sheets=google.sheets({version:"v4",auth})
async function tab(name){const r=await sheets.spreadsheets.values.get({spreadsheetId:process.env.GAMES_SHEETS_ID,range:`${name}!A:Z`});const rows=r.data.values||[];if(rows.length<2)return [];const h=rows[0].map(normH);return rows.slice(1).map(row=>{const o={};h.forEach((x,i)=>{if(x)o[x]=(row[i]??"").trim()});return o})}

function rowToDoc(rec,status){const title=rec["title"]??"";if(!title)return null;const date=normDate(rec["event date"]??"");if(!date)return null;const link=rec["registration link"]??"";return {_id:gameId(title,date),title,date,status,location:rec["location"]||undefined,organizers:rec["organizer"]||undefined,deadline:normDate(rec["registration end date"]??"")||undefined,registrationUrl:link.startsWith("http")?link:undefined}}

const up=(await tab("Upcoming Games")).filter(r=>(r["is it published?"]??"").toLowerCase()==="published").map(r=>rowToDoc(r,"upcoming"))
const old=(await tab("old games")).map(r=>rowToDoc(r,"past"))
const seen=new Set(); const sheetDocs=[]
for(const d of [...up,...old]){if(!d||seen.has(d._id))continue;seen.add(d._id);sheetDocs.push(d)}
const sheetById=new Map(sheetDocs.map(d=>[d._id,d]))

const c=createClient({projectId:process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,dataset:"production",token:process.env.SANITY_API_TOKEN,apiVersion:"2024-01-01",useCdn:false})
const existing=await c.fetch('*[_type=="gameEvent"]{_id,title,date,description}')

// map each sheet doc id -> its descriptions from covered existing docs (pick closest date)
const descFor=new Map()
const toDelete=[], toKeep=[]
const dist=(a,b)=>Math.abs(new Date(a)-new Date(b))
for(const e of existing){
  let target=null
  if(ALIAS[e._id]){const a=ALIAS[e._id];target=gameId(a.title,a.date)}
  else{const sd=sheetDocs.find(s=>key(s.title)===key(e.title)&&yr(s.date)===yr(e.date));if(sd)target=sd._id}
  if(target&&sheetById.has(target)){
    toDelete.push(e)
    if(e.description&&e.description.trim()){
      const sdDate=sheetById.get(target).date
      const prev=descFor.get(target)
      if(!prev||dist(e.date,sdDate)<prev.d) descFor.set(target,{desc:e.description,d:dist(e.date,sdDate)})
    }
  } else toKeep.push(e)
}

const creates=sheetDocs.map(d=>({...d,description:descFor.get(d._id)?.desc}))
const withDesc=creates.filter(d=>d.description).length

console.log(`MODE: ${APPLY?"APPLY (writing!)":"DRY RUN"}`)
console.log(`\nSheet events -> game-* docs to create/replace: ${creates.length}  (with carried-over description: ${withDesc})`)
console.log(`Old event-* docs to DELETE (covered by sheet): ${toDelete.length}`)
console.log(`Old event-* docs to KEEP (not in sheet, Studio-only): ${toKeep.length}`)
for(const k of toKeep.sort((a,b)=>a.date.localeCompare(b.date))) console.log(`    KEEP  ${k.date}  ${k.title.slice(0,55)}`)
const noDesc=creates.filter(d=>!d.description)
console.log(`\nSheet events with NO description after carry-over: ${noDesc.length}`)

if(!APPLY){console.log("\n(dry run — no changes. re-run with --apply to execute.)");process.exit(0)}

const createIds=new Set(creates.map(d=>d._id))
let tx=c.transaction()
for(const d of creates){const doc={_id:d._id,_type:"gameEvent",title:d.title,date:d.date,status:d.status};for(const f of ["location","organizers","deadline","registrationUrl","description"])if(d[f])doc[f]=d[f];tx=tx.createOrReplace(doc)}
for(const e of toDelete) if(!createIds.has(e._id)) tx=tx.delete(e._id) // never delete a doc we're (re)creating
const res=await tx.commit()
console.log(`\nApplied. Mutations: ${res.results.length}`)
const total=await c.fetch('count(*[_type=="gameEvent"])')
console.log(`gameEvent docs now: ${total}`)
