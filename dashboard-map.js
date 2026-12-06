import {georeference,geoLabels} from './georeference.js';
import {renderDashboardMap as vector,destroyDashboardMap as destroyVector} from './maplibre-dashboard.js?v=2';
let globe=null,version=0,orientation=null;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
export function destroyDashboardMap(){version++;if(globe){globe.dispose();globe=null}destroyVector()}
export async function renderDashboardMap(rows,prefs,onOpen){
 if(prefs.mapStyle!=='archa'||prefs.mapMode!=='globe')return vector(rows,prefs.mapStyle==='archa'?{...prefs,mapStyle:'dark'}:prefs,onOpen);
 const token=++version,container=document.getElementById('customMap'),status=document.getElementById('customMapStatus'),tools=document.getElementById('archaTools'),pick=document.getElementById('archaPick');if(!container)return;
 const groups=new Map();let mapped=0;
 for(const r of rows){const refs=georeference(r);if(refs.length)mapped++;for(const loc of refs){const k=Number(loc.lng).toFixed(5)+','+Number(loc.lat).toFixed(5);if(!groups.has(k))groups.set(k,{loc,items:[]});groups.get(k).items.push({r,loc})}}
 const features=[...groups.values()].map(({loc,items})=>({type:'Feature',geometry:{type:'Point',coordinates:[Number(loc.lng),Number(loc.lat)]},properties:{items,name:loc.name}}));
 const message=mapped+' registros georreferenciados · '+groups.size+' locais · '+(rows.length-mapped)+' pendentes. Referências geográficas aproximadas.';
 status.textContent=message;container.classList.toggle('mono-map',!!prefs.monochrome);
 try{const {createGlobe}=await import('./three-globe.js');if(token!==version||!container.isConnected)return;
 globe=createGlobe(container,{onError:e=>{if(token===version)status.textContent=message+' · '+e.message},onChange:v=>{if(token!==version)return;if(v.lat!=null)orientation=v;const z=tools.querySelector('input');if(z&&document.activeElement!==z&&v.zoom!=null)z.value=v.zoom;const b=tools.querySelector('[data-spin]');if(b)b.textContent=v.spinning?'Pausar':'Girar'},onPick:f=>{pick.replaceChildren();const close=el('button','×','archa-close');close.onclick=()=>pick.hidden=true;pick.append(close,el('h2',f.properties.name));for(const {r,loc} of f.properties.items){const b=el('button',r.title,'dash-record');b.onclick=()=>onOpen(r.id);const card=el('div',null,'map-entry');card.append(b,el('strong',String(r.org??'').trim()||'Organização não informada','map-employer'),el('small',(geoLabels[loc.kind]||loc.kind)+' · '+r.category));pick.append(card)}pick.hidden=false}});
 const active=globe;active.setSites(features);active.setDotSize(8);if(orientation)active.flyTo([orientation.lng,orientation.lat],orientation.zoom);else active.flyTo([-60,-5],10);active.setSpinning(prefs.spin===true);
 tools.replaceChildren();tools.hidden=false;const button=(label,cb)=>{const b=el('button',label,'secondary');b.type='button';b.onclick=cb;tools.append(b);return b};button('+',()=>active.setZoom(active.getZoom()+8));const range=el('input');range.type='range';range.min=0;range.max=100;range.value=active.getZoom();range.setAttribute('aria-label','Zoom');range.oninput=()=>active.setZoom(Number(range.value));tools.append(range);button('−',()=>active.setZoom(active.getZoom()-8));button(prefs.spin?'Pausar':'Girar',()=>{const b=tools.querySelector('[data-spin]');active.setSpinning(b.textContent==='Girar')}).dataset.spin='1';button('⛶',()=>{const stage=document.getElementById('mapStage');if(document.fullscreenElement)document.exitFullscreen();else stage.requestFullscreen?.().catch(()=>{})});document.getElementById('customMapReset').onclick=()=>active.flyTo([-60,-5],10);await active.ready;
 }catch(e){if(token===version){status.textContent=message+' · Globo indisponível; tente outro estilo.';console.error(e)}}
}
