import React, { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { QRCodeSVG } from "qrcode.react";
import {
  Wallet, UserRound, CarFront, MapPin, Navigation, Search, ShieldAlert,
  Phone, MessageCircle, Copy, Clock3, Star, CheckCircle2, ArrowRight,
  CreditCard, Route, Users, X, ShieldCheck, SlidersHorizontal, Radio,
  ChevronDown, CircleDollarSign, Gauge, Heart, Smartphone, RefreshCw
} from "lucide-react";

const places = [
  ["Kikolo (Cacuaco)",-8.7985,13.3442],["Cacuaco Vila",-8.7780,13.3715],
  ["Mutamba",-8.8147,13.2302],["Ilha de Luanda",-8.7932,13.2268],
  ["Talatona",-8.9189,13.1895],["Kilamba (Centralidade)",-8.9958,13.2683],
  ["Viana (Vila)",-8.9036,13.3725],["Zango 1",-8.9580,13.3850],
  ["Zango 3",-8.9950,13.4020],["Benfica",-8.9565,13.1580],
  ["Patriota",-8.9420,13.1820],["Camama",-8.9165,13.2580],
  ["Maianga",-8.8315,13.2335],["Alvalade",-8.8385,13.2450],
  ["Kinaxixi",-8.8180,13.2410],["Maculusso",-8.8225,13.2380],
  ["Sambizanga",-8.7950,13.2620],["Cazenga (Hoji-ya-Henda)",-8.8280,13.2980],
  ["Rocha Pinto",-8.8580,13.2180],["Morro Bento",-8.8890,13.1960],
  ["Nova Vida",-8.8980,13.2280],["Aeroporto Internacional (4 de Fevereiro)",-8.8583,13.2311]
].map(([name,lat,lng])=>({name,lat,lng}));

const drivers = [
  { company:"Vambazar", driver:"Mateus Domingos Manuel", plate:"LD-28-41-EA", car:"Suzuki Alto", color:"Branco", hex:"#e5e7eb", rating:4.7, phone:"+244923411890", operator:"+244923000101", category:"Económico", comfort:1, speed:2, base:520, perKm:155 },
  { company:"Yango", driver:"António Sebastião Kiala", plate:"LD-45-82-GH", car:"Hyundai Grand i10", color:"Prata", hex:"#94a3b8", rating:4.8, phone:"+244934782110", operator:"+244923000202", category:"Start — Chegada rápida", comfort:2, speed:1, base:650, perKm:175 },
  { company:"Heetch", driver:"Carlos Alberto Fernandes", plate:"LD-79-14-JC", car:"Toyota Corolla Executive", color:"Preto", hex:"#1f2937", rating:4.9, phone:"+244941605320", operator:"+244923000303", category:"Conforto Plus — AC e espaço", comfort:3, speed:3, base:900, perKm:210 }
];
const NAVY = "#0F172A";
const CENTRAL = "+244935259780";
const money = n => Math.round(n).toLocaleString("pt-PT") + " Kz";
const cleanPhone = n => (n || "").replace(/[^\d]/g,"");
const queryFor = (p) => `${p.lat},${p.lng}`;

function CarSvg({ color="#1f2937" }) {
  return <svg width="44" height="28" viewBox="0 0 88 56" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="44" cy="29" rx="39" ry="23" fill="#0f172a" opacity=".15"/>
    <rect x="7" y="13" width="74" height="31" rx="12" fill={color} stroke="#0f172a" strokeWidth="2"/>
    <path d="M24 13 31 5h26l8 8v30H24Z" fill={color} stroke="#0f172a" strokeWidth="2"/>
    <path d="M32 9h23l5 10H26Z" fill="#cbd5e1" stroke="#334155" strokeWidth="1.5"/>
    <path d="M26 22h36v15H26Z" fill="#94a3b8" stroke="#334155" strokeWidth="1.5"/>
    <path d="M11 18h5v8h-5M72 18h5v8h-5M11 34h5v7h-5M72 34h5v7h-5" fill="#f8fafc"/>
    <path d="M4 21h4v12H4M80 21h4v12h-4" fill="#f8fafc" stroke="#64748b"/>
  </svg>;
}
const carIcon = (color) => L.divIcon({ className:"car-marker", html:`<div style="filter:drop-shadow(0 3px 3px #0004);transform:translate(-22px,-14px)">${renderCar(color)}</div>`, iconSize:[44,28], iconAnchor:[22,14] });
function renderCar(color) {
  return `<svg width="44" height="28" viewBox="0 0 88 56" xmlns="http://www.w3.org/2000/svg"><ellipse cx="44" cy="29" rx="39" ry="23" fill="#0f172a" opacity=".15"/><rect x="7" y="13" width="74" height="31" rx="12" fill="${color}" stroke="#0f172a" stroke-width="2"/><path d="M24 13 31 5h26l8 8v30H24Z" fill="${color}" stroke="#0f172a" stroke-width="2"/><path d="M32 9h23l5 10H26Z" fill="#cbd5e1" stroke="#334155" stroke-width="1.5"/><path d="M26 22h36v15H26Z" fill="#94a3b8" stroke="#334155" stroke-width="1.5"/><path d="M11 18h5v8h-5M72 18h5v8h-5M11 34h5v7h-5M72 34h5v7h-5" fill="#f8fafc"/></svg>`;
}

function FitBounds({ points }) {
  const map = useMap();
  useEffect(() => { if (points?.length > 1) map.fitBounds(points, { padding:[35,35] }); }, [points, map]);
  return null;
}
function MapView({ origin, destination, route, carPosition, selectedDriver, tracking=false }) {
  const center = origin ? [origin.lat,origin.lng] : [-8.8383,13.2344];
  const routePoints = route?.geometry?.coordinates?.map(([lng,lat])=>[lat,lng]) || [];
  const boundsPoints = routePoints.length ? routePoints : [center, destination ? [destination.lat,destination.lng] : center];
  return <MapContainer center={center} zoom={12} scrollWheelZoom className="h-full min-h-[360px]">
    <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
    {origin && <Marker position={[origin.lat,origin.lng]}><Popup>Partida: {origin.name}</Popup></Marker>}
    {destination && <Marker position={[destination.lat,destination.lng]}><Popup>Destino: {destination.name}</Popup></Marker>}
    {routePoints.length > 1 && <Polyline positions={routePoints} pathOptions={{color:NAVY,weight:5,opacity:.9}}/>}
    {carPosition && selectedDriver && <Marker position={carPosition} icon={carIcon(selectedDriver.hex)}><Popup>{selectedDriver.company} · {selectedDriver.car}</Popup></Marker>}
    <FitBounds points={boundsPoints}/>
  </MapContainer>;
}

function App() {
  const tracking = new URLSearchParams(window.location.search).get("acompanhar")==="true";
  const params = new URLSearchParams(window.location.search);
  const [mode,setMode] = useState("passenger");
  const [wallet,setWallet] = useState(15000);
  const [origin,setOrigin] = useState(places.find(p=>p.name==="Mutamba"));
  const [destination,setDestination] = useState(places.find(p=>p.name==="Talatona"));
  const [route,setRoute] = useState(null);
  const [routeLoading,setRouteLoading] = useState(false);
  const [routeError,setRouteError] = useState("");
  const [offers,setOffers] = useState([]);
  const [filter,setFilter] = useState("cheap");
  const [selected,setSelected] = useState(drivers[0]);
  const [stage,setStage] = useState("search");
  const [arrival,setArrival] = useState(4);
  const [carProgress,setCarProgress] = useState(0);
  const [paymentOpen,setPaymentOpen] = useState(false);
  const [paymentKind,setPaymentKind] = useState("first");
  const [receipt,setReceipt] = useState(null);
  const [sosOpen,setSosOpen] = useState(false);
  const [discreet,setDiscreet] = useState(false);
  const [family,setFamily] = useState(["+244923000111","+244923000222",""]);
  const [shareOpen,setShareOpen] = useState(false);
  const [familyEdit,setFamilyEdit] = useState(false);
  const [qrToken,setQrToken] = useState("NZ-"+Math.random().toString(36).slice(2,9).toUpperCase());
  const [finalMethod,setFinalMethod] = useState("qr");
  const [balanceTopup,setBalanceTopup] = useState(false);
  const [gps,setGps] = useState([-8.8147,13.2302]);
  const [simulated,setSimulated] = useState(false);
  const [tripId] = useState("NZL-"+Date.now().toString().slice(-7));
  const [logoError,setLogoError] = useState(false);
  const [shareNotice,setShareNotice] = useState("");

  useEffect(()=>{
    if (tracking) {
      const o = places.find(p=>p.name.toLowerCase()===params.get("origem")?.toLowerCase()) || origin;
      const d = places.find(p=>p.name.toLowerCase()===params.get("destino")?.toLowerCase()) || destination;
      setOrigin(o); setDestination(d);
      const found = drivers.find(x=>x.driver===params.get("motorista") || x.plate===params.get("matricula")) || drivers[0];
      setSelected(found);
      setStage("in_transit");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(()=>{
    if (!tracking || !origin || !destination) return;
    let cancelled = false;
    (async () => {
      try {
        const url=`https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;
        const res=await fetch(url);
        const data=await res.json();
        if (!cancelled && data.code==="Ok" && data.routes?.[0]) setRoute(data.routes[0]);
      } catch { /* O ecrã familiar mantém o mapa mesmo sem resposta do serviço de rotas. */ }
    })();
    return ()=>{ cancelled = true; };
  }, [tracking, origin, destination]);

  useEffect(()=>{
    if (!route?.geometry?.coordinates?.length) return;
    const coords = route.geometry.coordinates;
    let i=0;
    const timer=setInterval(()=>{
      i=(i+1)%coords.length;
      setCarProgress(i/(coords.length-1 || 1));
      const [lng,lat]=coords[i];
      setGps([lat,lng]);
    }, Math.max(80, 6500/Math.min(coords.length,80)));
    return ()=>clearInterval(timer);
  },[route]);

  const currentCarPosition = useMemo(()=>{
    const coords=route?.geometry?.coordinates;
    if (!coords?.length) return null;
    const index=Math.min(coords.length-1,Math.floor(carProgress*(coords.length-1)));
    const [lng,lat]=coords[index];
    return [lat,lng];
  },[route,carProgress]);

  async function comparePrices() {
    if (!origin || !destination || origin.name===destination.name) { setRouteError("Escolha uma origem e um destino diferentes."); return; }
    setRouteLoading(true); setRouteError(""); setOffers([]);
    try {
      const url=`https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;
      const res=await fetch(url);
      if (!res.ok) throw new Error("O serviço de rotas não respondeu.");
      const data=await res.json();
      if (data.code!=="Ok" || !data.routes?.[0]) throw new Error("Não foi encontrada uma rota rodoviária.");
      const r=data.routes[0]; setRoute(r); setCarProgress(0);
      const km=r.distance/1000;
      const dynamic=drivers.map((d,i)=>{
        const variation=1+((((Math.round(km*10)+i*7)%9)-4)/100);
        const price=(d.base+km*d.perKm)*variation;
        const eta=Math.max(3,Math.round(r.duration/60*(0.22+i*.055)+[2,0,4][i]));
        return {...d,price,eta,km,comfortScore:d.comfort*10+d.rating};
      });
      setOffers(dynamic);
      setFilter("cheap");
    } catch(e) {
      setRouteError(`${e.message} Verifique a ligação à internet e tente novamente.`);
    } finally { setRouteLoading(false); }
  }

  const sortedOffers=useMemo(()=>{
    const copy=[...offers];
    if(filter==="cheap") return copy.sort((a,b)=>a.price-b.price);
    if(filter==="fast") return copy.sort((a,b)=>a.eta-b.eta);
    return copy.sort((a,b)=>b.comfortScore-a.comfortScore);
  },[offers,filter]);
  const winner=sortedOffers[0];
  const routeKm=route ? route.distance/1000 : 0;
  const total=selected && offers.length ? (offers.find(o=>o.company===selected.company)?.price || winner?.price || 0) : 0;
  const half=Math.ceil(total/2);
  const label=filter==="cheap"?"MAIS BARATO":filter==="fast"?"MAIS RÁPIDO":"MAIS CONFORTÁVEL";

  function callRide(offer) {
    setSelected(offer); setStage("driver_arriving"); setArrival(4); setCarProgress(0); setSimulated(false);
  }
  function makeShareUrl() {
    const u=new URL(window.location.href);
    u.searchParams.set("acompanhar","true");
    u.searchParams.set("origem",origin?.name||"Mutamba");
    u.searchParams.set("destino",destination?.name||"Talatona");
    u.searchParams.set("motorista",selected.driver);
    u.searchParams.set("matricula",selected.plate);
    u.searchParams.set("marca",selected.car);
    u.searchParams.set("cor",selected.color);
    return u.toString();
  }
  const sosMessage=`🚨 ALERTA SOS NZILA! Preciso de ajuda urgente. Viatura: ${selected.car} ${selected.color} | Matrícula: ${selected.plate} | Motorista: ${selected.driver} | Empresa: ${selected.company} | GPS Atual: ${gps[0].toFixed(5)}, ${gps[1].toFixed(5)} | Acompanhar ao vivo: ${makeShareUrl()}`;
  const familyMessage=`Acompanhe a minha viagem Nzila: ${origin?.name} → ${destination?.name}. Motorista: ${selected.driver}, viatura ${selected.car}, matrícula ${selected.plate}. Localização: ${makeShareUrl()}`;

  function externalShare(kind,phone,message) {
    const digits=cleanPhone(phone);
    const url=kind==="wa" ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : `sms:+${digits}?body=${encodeURIComponent(message)}`;
    window.open(url,"_blank","noopener,noreferrer");
  }
  async function copyLink() {
    try { await navigator.clipboard.writeText(makeShareUrl()); setShareNotice("Link copiado."); }
    catch { setShareNotice("Não foi possível copiar automaticamente. Copie o endereço do navegador."); }
    setTimeout(()=>setShareNotice(""),3000);
  }
  function pay(kind) {
    if(kind==="first") {
      if(wallet<half) { setPaymentOpen(false); setBalanceTopup(true); return; }
      setWallet(v=>v-half);
      setReceipt({kind:"first",amount:half,status:"50% Pago • 50% Pendente",date:new Date().toLocaleString("pt-PT")});
      setStage("in_transit");
    } else {
      const remainder=total-half;
      if(finalMethod==="automatic" && wallet<remainder) { setPaymentOpen(false); setBalanceTopup(true); return; }
      if(finalMethod==="automatic") setWallet(v=>v-remainder);
      setReceipt({kind:"final",amount:remainder,status:"Viagem liquidada • 100% Pago",date:new Date().toLocaleString("pt-PT")});
      setStage("final_receipt");
    }
    setPaymentOpen(false);
  }
  function arriveAtDestination() {
    setStage("arrival_confirm");
    setCarProgress(1);
    if(route?.geometry?.coordinates?.length) {
      const [lng,lat]=route.geometry.coordinates.at(-1); setGps([lat,lng]);
    }
  }
  const logo = <div className="flex items-center gap-2">
    {!logoError ? <img src="/nzila-logo.webp" alt="Nzila" className="h-10 w-auto max-w-[150px] object-contain" onError={()=>setLogoError(true)}/> :
      <div className="text-2xl font-black tracking-tight text-slate-900">nzila<span className="text-slate-400">.</span></div>}
  </div>;

  if (tracking) return <div className="min-h-screen bg-[#F8FAFC]">
    <header className="bg-white border-b border-slate-200 px-4 py-3"><div className="max-w-6xl mx-auto flex items-center justify-between">{logo}<span className="text-sm font-semibold text-slate-700">Monitorização Familiar Nzila — Ao Vivo</span></div></header>
    <main className="max-w-6xl mx-auto p-4 grid lg:grid-cols-[1.2fr_.8fr] gap-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-2 h-[65vh] min-h-[430px]"><MapView origin={origin} destination={destination} route={route} carPosition={currentCarPosition} selectedDriver={selected} tracking/></div>
      <div className="space-y-4">
        <section className="bg-white border border-slate-200 rounded-2xl p-5"><div className="flex items-center gap-2 text-sm text-slate-500"><Radio size={16}/> Estado da viagem</div><h1 className="text-xl font-bold mt-2">Viagem acompanhada</h1><p className="text-sm text-slate-500 mt-1">{origin?.name} → {destination?.name}</p><div className="mt-4 grid grid-cols-2 gap-3 text-sm"><div><p className="text-slate-400">Motorista</p><b>{params.get("motorista")||selected.driver}</b></div><div><p className="text-slate-400">Matrícula</p><b>{params.get("matricula")||selected.plate}</b></div><div><p className="text-slate-400">Viatura</p><b>{params.get("marca")||selected.car}</b></div><div><p className="text-slate-400">GPS</p><b>{gps[0].toFixed(5)}, {gps[1].toFixed(5)}</b></div></div></section>
        <button onClick={()=>setSosOpen(true)} className="w-full rounded-xl bg-[#DC2626] text-white py-4 font-bold flex justify-center gap-2"><ShieldAlert/> SOS — Preciso de ajuda</button>
        <p className="text-xs text-slate-500">A localização apresentada depende da partilha do dispositivo. Esta demonstração não substitui um serviço de emergência.</p>
      </div>
    </main>
    {sosOpen && <Modal title="Emergência ativa" close={()=>setSosOpen(false)}><SOSPanel selected={selected} message={sosMessage} discreet={discreet} setDiscreet={setDiscreet} send={externalShare}/></Modal>}
  </div>;

  return <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
    <header className="sticky top-0 z-[1000] bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 h-[68px] flex items-center justify-between gap-3">
        {logo}
        <div className="flex items-center gap-2 sm:gap-3">
          <button onClick={()=>setBalanceTopup(true)} className="border border-slate-200 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold flex items-center gap-2 hover:bg-slate-50"><Wallet size={16}/> <span>Carteira: {wallet.toLocaleString("pt-PT")} Kz</span></button>
          <div className="flex rounded-xl bg-slate-100 p-1 text-xs sm:text-sm">
            <button onClick={()=>setMode("passenger")} className={`px-3 py-2 rounded-lg ${mode==="passenger"?"bg-white shadow-sm font-semibold":"text-slate-500"}`}>Passageiro</button>
            <button onClick={()=>setMode("driver")} className={`px-3 py-2 rounded-lg ${mode==="driver"?"bg-white shadow-sm font-semibold":"text-slate-500"}`}>Motorista</button>
          </div>
        </div>
      </div>
    </header>

    <main className="max-w-7xl mx-auto px-4 py-7">
      <div className="max-w-3xl mx-auto">
        <p className="text-center text-xs text-slate-400 mb-3">Nzila começa em ti.</p>
        {mode==="passenger" ? <>
          {stage==="search" && <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 soft-shadow">
            <div className="flex items-center gap-2 mb-5"><div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center"><Route size={18}/></div><div><h1 className="font-bold text-lg">Onde vamos?</h1><p className="text-xs text-slate-500">Compare operadores numa só viagem.</p></div></div>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="block"><span className="text-xs font-semibold text-slate-500">PARTIDA</span><div className="relative mt-1"><MapPin size={16} className="absolute left-3 top-3 text-slate-400"/><select value={origin?.name||""} onChange={e=>setOrigin(places.find(p=>p.name===e.target.value))} className="w-full appearance-none rounded-xl border border-slate-200 py-3 pl-9 pr-3 bg-white text-sm">{places.map(p=><option key={p.name}>{p.name}</option>)}</select></div></label>
              <label className="block"><span className="text-xs font-semibold text-slate-500">DESTINO</span><div className="relative mt-1"><Navigation size={16} className="absolute left-3 top-3 text-slate-400"/><select value={destination?.name||""} onChange={e=>setDestination(places.find(p=>p.name===e.target.value))} className="w-full appearance-none rounded-xl border border-slate-200 py-3 pl-9 pr-3 bg-white text-sm">{places.map(p=><option key={p.name}>{p.name}</option>)}</select></div></label>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between mb-2"><p className="text-sm font-semibold flex items-center gap-2"><Users size={16}/> Contactos de confiança</p><button onClick={()=>setFamilyEdit(!familyEdit)} className="text-xs text-slate-500 underline">{familyEdit?"Concluir":"Editar contactos"}</button></div>
              {familyEdit ? <div className="space-y-2">{family.map((f,i)=><input key={i} value={f} onChange={e=>setFamily(a=>a.map((v,j)=>j===i?e.target.value:v))} placeholder={`Contacto ${i+1} (ex.: +244923000111)`} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"/>)}</div> : <p className="text-xs text-slate-500">{family.filter(Boolean).length} contacto(s) configurado(s)</p>}
            </div>
            <button disabled={routeLoading} onClick={comparePrices} className="mt-5 w-full bg-[#0F172A] text-white rounded-xl py-3.5 font-semibold flex items-center justify-center gap-2 disabled:opacity-60">{routeLoading?<RefreshCw className="animate-spin" size={18}/>:<Search size={18}/>} {routeLoading?"A calcular rota...":"Comparar Preços"}</button>
            {routeError && <p className="text-sm text-red-600 mt-3">{routeError}</p>}
          </section>}

          {stage==="search" && <div className="mt-4 bg-white border border-slate-200 rounded-2xl p-2 h-[360px]"><MapView origin={origin} destination={destination} route={route} carPosition={currentCarPosition} selectedDriver={selected}/></div>}

          {offers.length>0 && stage==="search" && <section className="mt-5">
            <div className="flex items-center justify-between gap-2 mb-3"><div><h2 className="font-bold">Ofertas disponíveis</h2><p className="text-xs text-slate-500">{routeKm.toFixed(1)} km por estrada · {Math.round(route.duration/60)} min estimados</p></div><span className="text-xs text-slate-500">{offers.length} operadores</span></div>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {[["cheap","Mais barato"],["fast","Mais rápido"],["comfort","Mais confortável"]].map(([v,t])=><button key={v} onClick={()=>setFilter(v)} className={`rounded-xl border px-2 py-2.5 text-xs font-semibold ${filter===v?"bg-slate-900 border-slate-900 text-white":"bg-white border-slate-200 text-slate-600"}`}>{t}</button>)}
            </div>
            <div className="space-y-3">{sortedOffers.map((o,i)=><article key={o.company} className={`bg-white border rounded-2xl p-4 ${i===0?"border-slate-900 ring-1 ring-slate-900/10":"border-slate-200"}`}>
              <div className="flex items-start justify-between gap-3"><div><div className="flex items-center gap-2 flex-wrap"><h3 className="font-bold">{o.company}</h3>{i===0&&<span className="text-[9px] font-black tracking-wide bg-slate-100 px-2 py-1 rounded-full">{label}</span>}</div><p className="text-xs text-slate-500 mt-1">{o.category}</p></div><div className="text-right"><p className="font-extrabold text-lg">{money(o.price)}</p><p className="text-xs text-slate-500">Total estimado</p></div></div>
              <div className="grid grid-cols-3 gap-2 mt-4 text-xs"><div className="flex items-center gap-1 text-slate-600"><Clock3 size={14}/>{o.eta} min chegada</div><div className="flex items-center gap-1 text-slate-600"><Star size={14}/>{o.rating.toFixed(1)} avaliação</div><div className="flex items-center gap-1 text-slate-600"><Heart size={14}/>{["Básico","Médio","Superior"][o.comfort-1]}</div></div>
              <button onClick={()=>callRide(o)} className={`mt-4 w-full rounded-xl py-3 text-sm font-semibold ${i===0?"bg-[#0F172A] text-white":"bg-slate-100 text-slate-900 hover:bg-slate-200"}`}>Chamar {o.company}</button>
            </article>)}</div>
          </section>}

          {["driver_arriving","in_transit","arrival_confirm","final_receipt"].includes(stage) && <RideFlow {...{stage,setStage,selected,origin,destination,route,routeKm,currentCarPosition,gps,arrival,setArrival,simulated,setSimulated,callRide,offers,total,half,wallet,setPaymentOpen,setPaymentKind,setSosOpen,setShareOpen,setFamily,family,externalShare,familyMessage,copyLink,shareNotice,receipt,arriveAtDestination,finalMethod,setFinalMethod,tripId,makeShareUrl,logo}}/>}
        </> : <DriverPanel {...{selected,setSelected,offers,stage,setMode,setStage,route,origin,destination,total,half,receipt,setPaymentOpen,setPaymentKind,setSosOpen,qrToken,wallet,tripId}}/>}
      </div>
    </main>

    <footer className="border-t border-slate-200 bg-white mt-10"><div className="max-w-7xl mx-auto px-4 py-5 text-center text-xs text-slate-500">Contactos para parcerias: 935259780 | E-mail: franciscocaetano646@gmail.com</div></footer>

    {paymentOpen && <Modal title={paymentKind==="first"?"Pagamento inicial — 50%":"Liquidação final — 50%"} close={()=>setPaymentOpen(false)}>
      <div className="text-center"><div className="inline-flex rounded-2xl bg-slate-50 p-4"><QRCodeSVG value={`NZILA|${tripId}|${paymentKind}|${paymentKind==="first"?half:total-half}|${qrToken}`} size={190} level="H" includeMargin/></div><p className="font-bold text-2xl mt-3">{money(paymentKind==="first"?half:total-half)}</p><p className="text-xs text-slate-500 mt-1">Referência: {tripId}</p><p className="text-sm mt-4 text-slate-600">{paymentKind==="first"?"Aponte a câmara do seu Multicaixa Express para o Código QR acima para autorizar os primeiros 50%.":"Leia o Código QR para autorizar os 50% finais."}</p><button onClick={()=>pay(paymentKind)} className="mt-5 w-full rounded-xl bg-slate-900 text-white py-3 font-semibold">Simular Leitura do Código QR e Pagar {paymentKind==="first"?"50%":"50%"}</button><p className="text-[11px] text-slate-400 mt-3">Simulação: não é uma transação bancária real nem debita uma conta Multicaixa.</p></div>
    </Modal>}

    {sosOpen && <Modal title="Painel de Emergência Ativa" close={()=>setSosOpen(false)}><SOSPanel selected={selected} message={sosMessage} discreet={discreet} setDiscreet={setDiscreet} send={externalShare}/></Modal>}
    {shareOpen && <Modal title="Partilhar localização da viagem" close={()=>setShareOpen(false)}><div className="space-y-3"><p className="text-sm text-slate-600">Envie o acompanhamento da viagem a alguém de confiança.</p>{family.map((f,i)=>f&&<div key={i} className="border border-slate-200 rounded-xl p-3"><p className="text-sm font-semibold mb-2">Contacto {i+1} · {f}</p><div className="grid grid-cols-2 gap-2"><button onClick={()=>externalShare("wa",f,familyMessage)} className="rounded-lg bg-green-600 text-white py-2 text-xs font-semibold flex items-center justify-center gap-1"><MessageCircle size={14}/> WhatsApp</button><button onClick={()=>externalShare("sms",f,familyMessage)} className="rounded-lg border border-slate-200 py-2 text-xs font-semibold flex items-center justify-center gap-1"><Phone size={14}/> SMS normal</button></div></div>)}<button onClick={copyLink} className="w-full border border-slate-200 rounded-xl py-3 text-sm font-semibold flex items-center justify-center gap-2"><Copy size={16}/> Copiar Link</button>{shareNotice&&<p className="text-xs text-center text-slate-600">{shareNotice}</p>}</div></Modal>}
    {balanceTopup && <Modal title="Carteira Nzila" close={()=>setBalanceTopup(false)}><div className="text-center"><Wallet className="mx-auto" size={30}/><p className="text-sm text-slate-500 mt-2">Saldo disponível</p><p className="text-3xl font-black mt-1">{wallet.toLocaleString("pt-PT")} Kz</p><p className="text-xs text-slate-400 mt-4">Para esta versão de demonstração, o saldo pode ser reposto localmente.</p><button onClick={()=>{setWallet(v=>v+10000);setBalanceTopup(false)}} className="mt-4 w-full bg-slate-900 text-white rounded-xl py-3 font-semibold">Adicionar 10.000 Kz (simulação)</button></div></Modal>}
  </div>;
}

function RideFlow(props) {
  const {stage,setStage,selected,origin,destination,route,routeKm,currentCarPosition,gps,arrival,setArrival,simulated,setSimulated,offers,total,half,wallet,setPaymentOpen,setPaymentKind,setSosOpen,setShareOpen,family,receipt,arriveAtDestination,finalMethod,setFinalMethod,tripId,logo}=props;
  const [receiptOpen,setReceiptOpen]=useState(false);
  const [familyPanel,setFamilyPanel]=useState(false);
  const [familyMsg,setFamilyMsg]=useState("");
  const remaining=Math.max(0,4-arrival);
  return <div className="mt-4 space-y-4">
    <section className="bg-white border border-slate-200 rounded-2xl p-4">
      <div className="flex items-center justify-between"><div><p className="text-xs text-slate-500">Estado da viagem</p><h2 className="text-lg font-bold">{stage==="driver_arriving"?"Motorista a caminho":stage==="in_transit"?"Em viagem":stage==="arrival_confirm"?"Chegada ao destino":"Viagem concluída"}</h2></div><span className="text-xs bg-slate-100 rounded-full px-3 py-1">{tripId}</span></div>
      <div className="grid grid-cols-2 gap-3 mt-4 text-sm"><div><p className="text-xs text-slate-400">Partida</p><b>{origin?.name}</b></div><div><p className="text-xs text-slate-400">Destino</p><b>{destination?.name}</b></div></div>
    </section>
    <div className="bg-white border border-slate-200 rounded-2xl p-2 h-[340px]"><MapView origin={origin} destination={destination} route={route} carPosition={currentCarPosition} selectedDriver={selected}/></div>
    <section className="bg-white border border-slate-200 rounded-2xl p-4">
      <div className="flex items-center justify-between"><div><h3 className="font-bold">{selected.company}</h3><p className="text-xs text-slate-500">{selected.category}</p></div><div className="text-right"><p className="font-bold">{money(total)}</p><p className="text-xs text-slate-500">{routeKm.toFixed(1)} km</p></div></div>
      <div className="mt-3 grid grid-cols-2 gap-y-2 text-sm"><div><span className="text-slate-400 text-xs">Motorista</span><p className="font-semibold">{selected.driver}</p></div><div><span className="text-slate-400 text-xs">Matrícula</span><p className="font-semibold">{selected.plate}</p></div><div><span className="text-slate-400 text-xs">Viatura</span><p className="font-semibold">{selected.car} · {selected.color}</p></div><div><span className="text-slate-400 text-xs">Avaliação</span><p className="font-semibold">★ {selected.rating}</p></div></div>
    </section>
    {stage==="driver_arriving" && <section className="bg-white border border-slate-200 rounded-2xl p-4"><div className="flex items-center gap-2"><Clock3 size={18}/><b>Chegada estimada: {simulated?0:remaining} min</b></div><p className="text-xs text-slate-500 mt-1">Aproximação simulada do motorista ao ponto de partida.</p><button onClick={()=>{setSimulated(true);setArrival(4)}} className="mt-4 w-full rounded-xl bg-slate-100 py-3 font-semibold text-sm">Simular Chegada do Motorista</button>{simulated&&<button onClick={()=>setPaymentOpen(true)||setStage("first_payment")} className="mt-2 w-full rounded-xl bg-slate-900 text-white py-3 font-semibold text-sm">Já estou dentro do carro — Confirmar Embarque</button>}</section>}
    {stage==="in_transit" && <section className="bg-white border border-slate-200 rounded-2xl p-4"><div className="flex justify-between items-center"><b className="flex items-center gap-2"><Navigation size={16}/> Corrida em andamento</b><span className="text-xs text-slate-500">GPS {gps[0].toFixed(5)}, {gps[1].toFixed(5)}</span></div><div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm flex justify-between"><span>1.º pagamento</span><b className="text-slate-700">{money(half)} · Pago</b></div><div className="mt-2 rounded-xl bg-slate-50 p-3 text-sm flex justify-between"><span>Saldo pendente</span><b>{money(total-half)}</b></div><button onClick={()=>setFamilyPanel(!familyPanel)} className="mt-3 w-full border border-slate-200 rounded-xl py-3 text-sm font-semibold flex justify-center gap-2"><Users size={16}/> Partilhar localização</button>{familyPanel&&<div className="mt-3 space-y-2"><p className="text-xs text-slate-500">Contactos de confiança configurados no início da viagem.</p>{family.filter(Boolean).map((f,i)=><div key={f} className="flex justify-between text-xs border-b py-2"><span>{f}</span><button onClick={()=>props.externalShare("wa",f,`Acompanhe a minha viagem Nzila: ${props.makeShareUrl()}`)} className="text-green-700 font-semibold">WhatsApp</button></div>)}<button onClick={()=>navigator.clipboard?.writeText(props.makeShareUrl())} className="text-xs underline">Copiar link de acompanhamento</button></div>}<button onClick={arriveAtDestination} className="mt-3 w-full rounded-xl bg-slate-900 text-white py-3 font-semibold">Simular chegada ao destino</button></section>}
    {stage==="arrival_confirm" && <section className="bg-white border border-slate-200 rounded-2xl p-4"><h3 className="font-bold">Chegaste ao destino?</h3><p className="text-sm text-slate-500 mt-1">Confirma a chegada para concluir o pagamento e emitir o recibo final.</p><div className="mt-4"><label className="text-xs text-slate-500">Liquidação dos 50% finais</label><div className="flex gap-2 mt-2"><button onClick={()=>setFinalMethod("qr")} className={`flex-1 rounded-lg border py-2 text-sm ${finalMethod==="qr"?"border-slate-900 bg-slate-50 font-semibold":"border-slate-200"}`}>Código QR</button><button onClick={()=>setFinalMethod("automatic")} className={`flex-1 rounded-lg border py-2 text-sm ${finalMethod==="automatic"?"border-slate-900 bg-slate-50 font-semibold":"border-slate-200"}`}>Carteira Nzila</button></div></div><button onClick={()=>{setPaymentKind("final");setPaymentOpen(true)}} className="mt-4 w-full bg-green-600 text-white rounded-xl py-3 font-bold">Eu cheguei segura/o</button></section>}
    {stage==="final_receipt" && <section className="bg-white border border-slate-200 rounded-2xl p-5 text-center"><CheckCircle2 className="mx-auto text-green-600" size={38}/><h3 className="font-bold text-xl mt-2">Viagem concluída</h3><p className="text-sm text-slate-500 mt-1">Recibo final · {tripId}</p><div className="my-4 p-4 rounded-xl bg-slate-50 text-left text-sm space-y-2"><div className="flex justify-between"><span>Total</span><b>{money(total)}</b></div><div className="flex justify-between"><span>Pago nesta etapa</span><b>{money(total-half)}</b></div><div className="flex justify-between"><span>Estado</span><b className="text-green-700">100% Pago</b></div></div><button onClick={()=>setReceiptOpen(true)} className="w-full border border-slate-200 rounded-xl py-3 text-sm font-semibold">Ver recibo</button><button onClick={()=>window.location.reload()} className="mt-2 w-full bg-slate-900 text-white rounded-xl py-3 text-sm font-semibold">Nova viagem</button></section>}
    <div className="grid grid-cols-2 gap-2"><button onClick={()=>setSosOpen(true)} className="rounded-xl bg-[#DC2626] text-white py-3 font-bold text-sm flex items-center justify-center gap-2"><ShieldAlert size={17}/> SOS — Preciso de ajuda</button><a href={`tel:${selected.phone}`} className="rounded-xl border border-slate-200 bg-white py-3 font-semibold text-sm flex items-center justify-center gap-2"><Phone size={16}/> Ligar motorista</a></div>
    {receiptOpen&&<Modal title="Recibo final" close={()=>setReceiptOpen(false)}><div className="text-sm space-y-2"><p>Referência: {tripId}</p><p>Operadora: {selected.company}</p><p>Valor total: {money(total)}</p><p>Estado: 100% Pago</p></div></Modal>}
  </div>;
}

function DriverPanel({selected,setSelected,offers,stage,setMode,setStage,route,origin,destination,total,half,receipt,setPaymentOpen,setPaymentKind,setSosOpen,qrToken,wallet,tripId}) {
  const [showQR,setShowQR]=useState(false);
  const driver=selected||drivers[0];
  return <div className="space-y-4">
    <section className="bg-white border border-slate-200 rounded-2xl p-5"><div className="flex items-center gap-2"><CarFront size={20}/><h1 className="text-lg font-bold">Painel do Motorista</h1></div><p className="text-xs text-slate-500 mt-1">Gestão operacional e financeira da corrida.</p><label className="block mt-4 text-xs text-slate-500 font-semibold">PERFIL DO MOTORISTA</label><select value={driver.company} onChange={e=>setSelected(drivers.find(d=>d.company===e.target.value))} className="w-full mt-1 border border-slate-200 rounded-xl px-3 py-3 bg-white text-sm">{drivers.map(d=><option key={d.company} value={d.company}>{d.company} — {d.driver}</option>)}</select><div className="grid grid-cols-2 gap-3 mt-4 text-sm"><div><p className="text-xs text-slate-400">Viatura</p><b>{driver.car}</b></div><div><p className="text-xs text-slate-400">Matrícula</p><b>{driver.plate}</b></div><div><p className="text-xs text-slate-400">Avaliação</p><b>★ {driver.rating}</b></div><div><p className="text-xs text-slate-400">Telefone</p><b>{driver.phone}</b></div></div></section>
    <section className="bg-white border border-slate-200 rounded-2xl p-5"><h2 className="font-bold">Corrida atribuída</h2><p className="text-xs text-slate-500 mt-1">{origin?.name} → {destination?.name}</p><div className="mt-4 grid grid-cols-2 gap-3"><div className="bg-slate-50 rounded-xl p-3"><p className="text-xs text-slate-500">Total da corrida</p><b className="text-lg">{money(total)}</b></div><div className="bg-slate-50 rounded-xl p-3"><p className="text-xs text-slate-500">Recebido (50%)</p><b className="text-lg">{money(receipt?.kind==="first"?half:0)}</b></div></div><div className="mt-3 flex justify-between text-sm"><span>50% pendente</span><b>{money(total-half)}</b></div><button onClick={()=>setShowQR(!showQR)} className="mt-4 w-full rounded-xl bg-slate-900 text-white py-3 font-semibold">Apresentar Código QR ao passageiro</button>{showQR&&<div className="mt-4 text-center"><QRCodeSVG value={`NZILA|${tripId}|${qrToken}|${half}`} size={180}/><p className="text-xs text-slate-500 mt-2">Referência {tripId} · {money(half)}</p></div>}</section>
    <section className="bg-white border border-slate-200 rounded-2xl p-5"><h2 className="font-bold">Controlo da viagem</h2><div className="grid grid-cols-2 gap-2 mt-3"><button onClick={()=>setStage("driver_arriving")} className="rounded-xl bg-slate-100 py-3 text-sm font-semibold">A caminho</button><button onClick={()=>setStage("in_transit")} className="rounded-xl bg-slate-100 py-3 text-sm font-semibold">Em viagem</button></div><button onClick={()=>setSosOpen(true)} className="mt-3 w-full rounded-xl bg-red-600 text-white py-3 font-bold flex items-center justify-center gap-2"><ShieldAlert size={17}/> SOS do Motorista</button></section>
  </div>;
}

function SOSPanel({selected,message,discreet,setDiscreet,send}) {
  return <div className="space-y-3"><div className="rounded-xl bg-red-50 border border-red-100 p-3 text-sm text-red-800"><b>Emergência ativa.</b><p className="mt-1 text-xs">A mensagem inclui dados da viatura e o link de acompanhamento.</p></div><label className="flex items-center justify-between border border-slate-200 rounded-xl p-3 text-sm"><span className="font-semibold">Modo discreto</span><input type="checkbox" checked={discreet} onChange={e=>setDiscreet(e.target.checked)} className="w-5 h-5 accent-slate-900"/></label><button onClick={()=>send("wa",CENTRAL,message)} className="w-full bg-green-600 text-white rounded-xl py-3 text-sm font-bold flex items-center justify-center gap-2"><MessageCircle size={17}/> Enviar SOS WhatsApp → Central Nzila (935259780)</button><button onClick={()=>send("sms",CENTRAL,message)} className="w-full border border-slate-200 rounded-xl py-3 text-sm font-semibold flex items-center justify-center gap-2"><Phone size={17}/> Enviar SMS Normal → Central Nzila</button><button onClick={()=>send("wa",selected.operator,message)} className="w-full bg-green-600 text-white rounded-xl py-3 text-sm font-bold flex items-center justify-center gap-2"><MessageCircle size={17}/> Enviar SOS WhatsApp → Empresa ({selected.company})</button><button onClick={()=>send("sms",selected.operator,message)} className="w-full border border-slate-200 rounded-xl py-3 text-sm font-semibold flex items-center justify-center gap-2"><Phone size={17}/> Enviar SMS Normal → Empresa ({selected.company})</button><p className="text-[11px] text-slate-400">O envio depende da aplicação instalada e da confirmação do utilizador. O modo discreto apenas altera a interface; não oculta chamadas ou mensagens do sistema.</p></div>;
}

function Modal({title,close,children}) {
  return <div className="fixed inset-0 z-[2000] bg-slate-950/40 p-4 flex items-center justify-center" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}><div className="bg-white rounded-2xl p-5 w-full max-w-md max-h-[90vh] overflow-y-auto soft-shadow"><div className="flex items-center justify-between mb-4"><h2 className="font-bold">{title}</h2><button onClick={close} className="p-1 rounded-lg hover:bg-slate-100"><X size={20}/></button></div>{children}</div></div>;
}
export default App;
