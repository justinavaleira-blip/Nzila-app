import React, { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  Popup,
  useMap
} from "react-leaflet";
import L from "leaflet";
import { QRCodeSVG } from "qrcode.react";
import {
  Wallet, MapPin, Navigation, Search, ShieldAlert, Phone,
  MessageCircle, Copy, Clock3, Star, CheckCircle2, Route,
  Users, Radio, CarFront, RefreshCw, Share2, LocateFixed,
  ArrowLeft, CreditCard, X
} from "lucide-react";
import "leaflet/dist/leaflet.css";

/* -------------------------------------------------------
   NZILA — demonstração React para mobilidade em Luanda
   -------------------------------------------------------
   Nota: preços e operadores são estimativas demonstrativas.
   Esta versão não reserva viaturas nem processa pagamentos reais.
*/

const PLACES = [
  ["Kikolo (Cacuaco)", -8.7985, 13.3442],
  ["Cacuaco Vila", -8.7780, 13.3715],
  ["Mutamba", -8.8147, 13.2302],
  ["Ilha de Luanda", -8.7932, 13.2268],
  ["Talatona", -8.9189, 13.1895],
  ["Kilamba (Centralidade)", -8.9958, 13.2683],
  ["Viana (Vila)", -8.9036, 13.3725],
  ["Zango 1", -8.9580, 13.3850],
  ["Zango 3", -8.9950, 13.4020],
  ["Benfica", -8.9565, 13.1580],
  ["Patriota", -8.9420, 13.1820],
  ["Camama", -8.9165, 13.2580],
  ["Maianga", -8.8315, 13.2335],
  ["Alvalade", -8.8385, 13.2450],
  ["Kinaxixi", -8.8180, 13.2410],
  ["Maculusso", -8.8225, 13.2380],
  ["Sambizanga", -8.7950, 13.2620],
  ["Cazenga (Hoji-ya-Henda)", -8.8280, 13.2980],
  ["Rocha Pinto", -8.8580, 13.2180],
  ["Morro Bento", -8.8890, 13.1960],
  ["Nova Vida", -8.8980, 13.2280],
  ["Aeroporto Internacional (4 de Fevereiro)", -8.8583, 13.2311]
].map(([name, lat, lng]) => ({ name, lat, lng }));

const DRIVERS = [
  {
    company: "Vambazar",
    driver: "Mateus Domingos Manuel",
    plate: "LD-28-41-EA",
    car: "Suzuki Alto",
    color: "Branco",
    hex: "#e5e7eb",
    rating: 4.7,
    phone: "+244923411890",
    operator: "+244923000101",
    category: "Económico",
    comfort: 1,
    base: 520,
    perKm: 155
  },
  {
    company: "Yango",
    driver: "António Sebastião Kiala",
    plate: "LD-45-82-GH",
    car: "Hyundai Grand i10",
    color: "Prata",
    hex: "#94a3b8",
    rating: 4.8,
    phone: "+244934782110",
    operator: "+244923000202",
    category: "Start — Chegada rápida",
    comfort: 2,
    base: 650,
    perKm: 175
  },
  {
    company: "Heetch",
    driver: "Carlos Alberto Fernandes",
    plate: "LD-79-14-JC",
    car: "Toyota Corolla Executive",
    color: "Preto",
    hex: "#1f2937",
    rating: 4.9,
    phone: "+244941605320",
    operator: "+244923000303",
    category: "Conforto Plus — AC e espaço",
    comfort: 3,
    base: 900,
    perKm: 210
  }
];

const CENTRAL = "+244935259780";
const NAVY = "#0F172A";
const money = (value) =>
  `${Math.round(Number(value) || 0).toLocaleString("pt-PT")} Kz`;
const cleanPhone = (value) => (value || "").replace(/[^\d]/g, "");

function Logo() {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="flex items-center gap-2.5 shrink-0">
      {!imageFailed ? (
        <img
          src="/nzila-logo.webp"
          alt="Nzila"
          className="h-12 w-auto max-w-[190px] object-contain sm:h-14 sm:max-w-[210px]"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <>
          <div className="h-12 w-12 rounded-xl bg-[#0F172A] text-white grid place-items-center font-black text-2xl sm:h-14 sm:w-14">
            N
          </div>
          <span className="text-3xl font-black tracking-tight text-[#0F172A] sm:text-4xl">
            nzila<span className="text-emerald-500">.</span>
          </span>
        </>
      )}
    </div>
  );
}

function makePointIcon(kind) {
  const isOrigin = kind === "origin";
  const letter = isOrigin ? "A" : "B";
  const background = isOrigin ? "#0F172A" : "#E11D48";

  return L.divIcon({
    className: "nzila-map-pin",
    html: `
      <div style="
        width:34px;height:34px;border-radius:50% 50% 50% 4px;
        transform:rotate(-45deg);background:${background};
        border:3px solid #fff;box-shadow:0 2px 9px #0004;
        display:flex;align-items:center;justify-content:center;">
        <span style="
          transform:rotate(45deg);font:700 13px Arial;color:#fff;">
          ${letter}
        </span>
      </div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 30],
    popupAnchor: [0, -28]
  });
}

function makeCarIcon(color = "#ffffff") {
  // Ilustração vectorial de uma viatura vista de cima: nítida em telemóveis
  // e sem depender de imagens externas que possam falhar ao carregar.
  return L.divIcon({
    className: "nzila-car-pin",
    html: `
      <div style="width:38px;height:30px;display:grid;place-items:center;
        background:transparent;filter:drop-shadow(0 2px 2px #0004);">
        <svg width="38" height="30" viewBox="0 0 58 44" xmlns="http://www.w3.org/2000/svg" aria-label="Viatura Nzila">
          <rect x="7" y="8" width="44" height="29" rx="10" fill="#111827"/>
          <rect x="10" y="5" width="38" height="32" rx="10" fill="${color}" stroke="#0F172A" stroke-width="2"/>
          <path d="M17 10 Q18 8 22 8 H36 Q40 8 41 11 L44 17 H14 Z" fill="#93C5FD" stroke="#334155" stroke-width="1.2"/>
          <path d="M14 20 H44 V29 Q43 33 39 33 H19 Q14 33 14 29 Z" fill="#CBD5E1" stroke="#334155" stroke-width="1.2"/>
          <path d="M17 21 H41 V27 H17 Z" fill="#64748B"/>
          <rect x="3" y="13" width="5" height="9" rx="2" fill="#111827"/>
          <rect x="50" y="13" width="5" height="9" rx="2" fill="#111827"/>
          <rect x="3" y="27" width="5" height="8" rx="2" fill="#111827"/>
          <rect x="50" y="27" width="5" height="8" rx="2" fill="#111827"/>
          <rect x="17" y="5" width="7" height="3" rx="1.5" fill="#F8FAFC"/>
          <rect x="34" y="5" width="7" height="3" rx="1.5" fill="#F8FAFC"/>
          <rect x="18" y="34" width="6" height="2.5" rx="1" fill="#F87171"/>
          <rect x="34" y="34" width="6" height="2.5" rx="1" fill="#F87171"/>
        </svg>
      </div>`,
    iconSize: [38, 30],
    iconAnchor: [19, 15]
  });
}

// Ajusta a posição GPS ao ponto mais próximo do traçado rodoviário calculado.
// Assim o marcador visual não aparece em passeios, edifícios ou ao lado da via.
function positionAlongRoute(coordinates, progress) {
  if (!Array.isArray(coordinates) || coordinates.length < 2) return null;
  const bounded = Math.max(0, Math.min(1, progress));
  const scaled = bounded * (coordinates.length - 1);
  const index = Math.min(coordinates.length - 2, Math.floor(scaled));
  const fraction = scaled - index;
  const [lng1, lat1] = coordinates[index];
  const [lng2, lat2] = coordinates[index + 1];
  return [
    lat1 + (lat2 - lat1) * fraction,
    lng1 + (lng2 - lng1) * fraction
  ];
}

function snapPositionToRoute(position, coordinates) {
  if (!position || !Array.isArray(coordinates) || coordinates.length < 2) return position;
  const [lat, lng] = position;
  const cosLat = Math.cos((lat * Math.PI) / 180);
  let best = null;
  let bestDistance = Infinity;

  for (let i = 0; i < coordinates.length - 1; i += 1) {
    const [lng1, lat1] = coordinates[i];
    const [lng2, lat2] = coordinates[i + 1];
    const ax = (lng1 - lng) * cosLat;
    const ay = lat1 - lat;
    const bx = (lng2 - lng) * cosLat;
    const by = lat2 - lat;
    const dx = bx - ax;
    const dy = by - ay;
    const lengthSquared = dx * dx + dy * dy;
    const t = lengthSquared === 0
      ? 0
      : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / lengthSquared));
    const projectedX = ax + t * dx;
    const projectedY = ay + t * dy;
    const distance = projectedX * projectedX + projectedY * projectedY;

    if (distance < bestDistance) {
      bestDistance = distance;
      best = [lat1 + t * (lat2 - lat1), lng1 + t * (lng2 - lng1)];
    }
  }
  return best || position;
}

const originIcon = makePointIcon("origin");
const destinationIcon = makePointIcon("destination");
const carIcon = makeCarIcon();

function FitRoute({ route }) {
  const map = useMap();

  useEffect(() => {
    const coordinates = route?.geometry?.coordinates;
    if (!coordinates || coordinates.length < 2) return;

    const points = coordinates.map(([lng, lat]) => [lat, lng]);
    map.fitBounds(points, { padding: [36, 36], maxZoom: 14 });
  }, [route, map]);

  return null;
}

function MapView({
  origin,
  destination,
  route,
  carRoute,
  carPosition,
  showCar = false,
  heightClass = "h-[360px]"
}) {
  const center = origin
    ? [origin.lat, origin.lng]
    : [-8.8383, 13.2344];

  const routePoints =
    route?.geometry?.coordinates?.map(([lng, lat]) => [lat, lng]) || [];
  const carRoutePoints =
    carRoute?.geometry?.coordinates?.map(([lng, lat]) => [lat, lng]) || [];

  return (
    <div className={`w-full ${heightClass} overflow-hidden rounded-xl`}>
      <MapContainer
        center={center}
        zoom={12}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {origin && (
          <Marker position={[origin.lat, origin.lng]} icon={originIcon}>
            <Popup>Partida: {origin.name}</Popup>
          </Marker>
        )}

        {destination && (
          <Marker
            position={[destination.lat, destination.lng]}
            icon={destinationIcon}
          >
            <Popup>Chegada: {destination.name}</Popup>
          </Marker>
        )}

        {routePoints.length > 1 && (
          <>
            <Polyline
              positions={routePoints}
              pathOptions={{ color: NAVY, weight: 5, opacity: 0.88 }}
            />
            <FitRoute route={route} />
          </>
        )}
        {carRoutePoints.length > 1 && (
          <Polyline
            positions={carRoutePoints}
            pathOptions={{ color: "#16A34A", weight: 4, opacity: 0.75, dashArray: "7 8" }}
          />
        )}

        {showCar && carPosition && (
          <Marker position={carPosition} icon={carIcon}>
            <Popup>Viatura seleccionada</Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}

function Modal({ title, close, children }) {
  return (
    <div
      className="fixed inset-0 z-[2000] bg-slate-950/50 p-4 flex items-center justify-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="font-bold text-lg">{title}</h2>
          <button
            type="button"
            onClick={close}
            aria-label="Fechar"
            className="rounded-lg p-2 hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function App() {
  const params = new URLSearchParams(window.location.search);
  const tracking = params.get("acompanhar") === "true";

  const initialOrigin =
    PLACES.find((place) => place.name === params.get("origem")) ||
    PLACES.find((place) => place.name === "Mutamba");
  const initialDestination =
    PLACES.find((place) => place.name === params.get("destino")) ||
    PLACES.find((place) => place.name === "Talatona");

  const [mode, setMode] = useState("passenger");
  const [wallet, setWallet] = useState(15000);
  const [origin, setOrigin] = useState(initialOrigin);
  const [destination, setDestination] = useState(initialDestination);
  const [route, setRoute] = useState(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState("");
  const [offers, setOffers] = useState([]);
  const [filter, setFilter] = useState("cheap");
  const [selected, setSelected] = useState(() => {
    return (
      DRIVERS.find(
        (driver) =>
          driver.driver === params.get("motorista") ||
          driver.plate === params.get("matricula")
      ) || DRIVERS[0]
    );
  });
  const [stage, setStage] = useState(tracking ? "in_transit" : "search");
  const [arrivalSimulated, setArrivalSimulated] = useState(false);
  const [approachRoute, setApproachRoute] = useState(null);
  const [approachProgress, setApproachProgress] = useState(0);
  const [carProgress, setCarProgress] = useState(0);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paymentKind, setPaymentKind] = useState("first");
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [topupOpen, setTopupOpen] = useState(false);
  const [finalMethod, setFinalMethod] = useState("qr");
  const [family, setFamily] = useState(["+244923000111", "+244923000222", ""]);
  const [familyEdit, setFamilyEdit] = useState(false);
  const [shareNotice, setShareNotice] = useState("");
  const [gps, setGps] = useState(() => {
    const lat = Number(params.get("lat"));
    const lng = Number(params.get("lng"));
    return Number.isFinite(lat) && Number.isFinite(lng) && lat && lng
      ? [lat, lng]
      : [initialOrigin.lat, initialOrigin.lng];
  });
  const [gpsStatus, setGpsStatus] = useState("Localização ainda não partilhada");
  const [receipt, setReceipt] = useState(null);
  const [tripId] = useState(
    params.get("viagem") || `NZL-${Date.now().toString().slice(-7)}`
  );
  const [qrToken] = useState(
    `NZ-${Math.random().toString(36).slice(2, 9).toUpperCase()}`
  );

  const sortedOffers = useMemo(() => {
    const list = [...offers];
    if (filter === "cheap") return list.sort((a, b) => a.price - b.price);
    if (filter === "fast") return list.sort((a, b) => a.eta - b.eta);
    return list.sort((a, b) => b.comfortScore - a.comfortScore);
  }, [offers, filter]);

  const selectedOffer =
    offers.find((offer) => offer.company === selected.company) ||
    sortedOffers[0];

  const total = selectedOffer?.price || 0;
  const half = Math.ceil(total / 2);
  const routeKm = route ? route.distance / 1000 : 0;
  const filterLabel =
    filter === "cheap"
      ? "MAIS BARATO"
      : filter === "fast"
      ? "MAIS RÁPIDO"
      : "MAIS CONFORTÁVEL";

  const routeCoordinates = route?.geometry?.coordinates || [];
  const trackedPosition = routeCoordinates.length
    ? snapPositionToRoute(gps, routeCoordinates)
    : gps;
  const approachCoordinates = approachRoute?.geometry?.coordinates || [];
  const currentCarPosition = tracking
    ? trackedPosition
    : stage === "driver_arriving"
    ? positionAlongRoute(approachCoordinates, approachProgress)
    : positionAlongRoute(routeCoordinates, carProgress);


  // Simula a aproximação da viatura ao ponto de recolha, seguindo uma rota rodoviária.
  useEffect(() => {
    if (tracking || stage !== "driver_arriving" || !origin) return undefined;
    let cancelled = false;
    setApproachProgress(0);
    setArrivalSimulated(false);
    const nearestStart = [...PLACES]
      .filter((place) => place.name !== origin.name)
      .sort((a, b) => {
        const da = (a.lat - origin.lat) ** 2 + (a.lng - origin.lng) ** 2;
        const db = (b.lat - origin.lat) ** 2 + (b.lng - origin.lng) ** 2;
        return da - db;
      })[0];
    const startPoint = nearestStart || { lat: origin.lat + 0.01, lng: origin.lng - 0.01 };
    const url = `https://router.project-osrm.org/route/v1/driving/${startPoint.lng},${startPoint.lat};${origin.lng},${origin.lat}?overview=full&geometries=geojson`;
    fetch(url)
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((data) => {
        if (!cancelled && data.code === "Ok" && data.routes?.[0]) setApproachRoute(data.routes[0]);
      })
      .catch(() => { /* Sem rota rodoviária, não desenhar um trajecto em linha recta. */ });
    return () => { cancelled = true; };
  }, [tracking, stage, origin]);

  useEffect(() => {
    if (tracking || stage !== "driver_arriving" || approachCoordinates.length < 2) return undefined;
    setApproachProgress(0);
    let progress = 0;
    const timer = window.setInterval(() => {
      progress = Math.min(1, progress + 1 / 60);
      setApproachProgress(progress);
      if (progress >= 1) {
        window.clearInterval(timer);
        setArrivalSimulated(true);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [tracking, stage, approachRoute]);

  // Percurso da viagem: avanço gradual e interpolado para evitar saltos do marcador.
  useEffect(() => {
    if (tracking || stage !== "in_transit" || routeCoordinates.length < 2) return undefined;
    setCarProgress(0);
    let progress = 0;
    const timer = window.setInterval(() => {
      progress = Math.min(1, progress + 1 / 180);
      setCarProgress(progress);
      if (progress >= 1) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [tracking, stage, route]);

  // Ao abrir o link de acompanhamento, recuperar o traçado rodoviário
  // para posicionar o marcador sobre a estrada, sem alterar o GPS partilhado.
  useEffect(() => {
    if (!tracking || !origin || !destination) return undefined;
    const controller = new AbortController();
    const url =
      `https://router.project-osrm.org/route/v1/driving/` +
      `${origin.lng},${origin.lat};${destination.lng},${destination.lat}` +
      `?overview=full&geometries=geojson`;

    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Falha ao carregar o percurso");
        return response.json();
      })
      .then((data) => {
        if (data.code === "Ok" && data.routes?.[0]) setRoute(data.routes[0]);
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          // O mapa continua disponível mesmo sem o serviço de rotas.
        }
      });

    return () => controller.abort();
  }, [tracking, origin, destination]);

  useEffect(() => {
    if (!tracking) return;

    const sharedLat = Number(params.get("lat"));
    const sharedLng = Number(params.get("lng"));
    if (Number.isFinite(sharedLat) && Number.isFinite(sharedLng) && sharedLat && sharedLng) {
      setGps([sharedLat, sharedLng]);
      setGpsStatus("Última localização partilhada pelo passageiro");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function comparePrices() {
    if (!origin || !destination || origin.name === destination.name) {
      setRouteError("Escolha uma origem e um destino diferentes.");
      return;
    }

    setRouteLoading(true);
    setRouteError("");
    setOffers([]);
    setRoute(null);

    try {
      const url =
        `https://router.project-osrm.org/route/v1/driving/` +
        `${origin.lng},${origin.lat};${destination.lng},${destination.lat}` +
        `?overview=full&geometries=geojson`;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("O serviço de rotas não respondeu.");
      }

      const data = await response.json();
      if (data.code !== "Ok" || !data.routes?.[0]) {
        throw new Error("Não foi encontrada uma rota rodoviária.");
      }

      const calculatedRoute = data.routes[0];
      setRoute(calculatedRoute);

      const km = calculatedRoute.distance / 1000;
      const durationMinutes = calculatedRoute.duration / 60;

      const calculatedOffers = DRIVERS.map((driver, index) => {
        const variation =
          1 + ((((Math.round(km * 10) + index * 7) % 9) - 4) / 100);
        const price = (driver.base + km * driver.perKm) * variation;
        const eta = Math.max(
          3,
          Math.round(durationMinutes * (0.22 + index * 0.055) + [2, 0, 4][index])
        );

        return {
          ...driver,
          price,
          eta,
          km,
          comfortScore: driver.comfort * 10 + driver.rating
        };
      });

      setOffers(calculatedOffers);
      setFilter("cheap");
      setStage("search");
    } catch (error) {
      setRouteError(
        `${error.message} Verifique a ligação à internet e tente novamente.`
      );
    } finally {
      setRouteLoading(false);
    }
  }

  function callRide(offer) {
    setSelected(offer);
    setStage("driver_arriving");
    setArrivalSimulated(false);
    setApproachRoute(null);
    setApproachProgress(0);
    setGps([origin.lat, origin.lng]);
    setCarProgress(0);
    setGpsStatus("Ponto de partida da viagem");
  }

  function makeShareUrl(position = gps) {
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("acompanhar", "true");
    url.searchParams.set("origem", origin?.name || "Mutamba");
    url.searchParams.set("destino", destination?.name || "Talatona");
    url.searchParams.set("motorista", selected.driver);
    url.searchParams.set("matricula", selected.plate);
    url.searchParams.set("marca", selected.car);
    url.searchParams.set("viagem", tripId);
    url.searchParams.set("lat", String(position[0]));
    url.searchParams.set("lng", String(position[1]));
    return url.toString();
  }

  const familyMessage =
    `Acompanhe a minha viagem Nzila: ${origin?.name} → ${destination?.name}. ` +
    `Motorista: ${selected.driver}, viatura ${selected.car}, matrícula ${selected.plate}. ` +
    `Última localização partilhada: ${gps[0].toFixed(5)}, ${gps[1].toFixed(5)}. ` +
    `Link: ${makeShareUrl()}`;

  const sosMessage =
    `🚨 ALERTA SOS NZILA! Preciso de ajuda urgente. ` +
    `Viatura: ${selected.car} | Matrícula: ${selected.plate} | ` +
    `Motorista: ${selected.driver} | Operador: ${selected.company} | ` +
    `GPS: ${gps[0].toFixed(5)}, ${gps[1].toFixed(5)} | ` +
    `Acompanhar: ${makeShareUrl()}`;

  function externalShare(kind, phone, message) {
    const digits = cleanPhone(phone);
    const encoded = encodeURIComponent(message);
    const url =
      kind === "wa"
        ? `https://wa.me/${digits}?text=${encoded}`
        : `sms:+${digits}?body=${encoded}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function getCurrentLocation() {
    if (!navigator.geolocation) {
      setGpsStatus("Este dispositivo não suporta geolocalização.");
      return null;
    }

    setGpsStatus("A obter a localização do dispositivo...");

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const next = [position.coords.latitude, position.coords.longitude];
          setGps(next);
          setGpsStatus("Localização do dispositivo actualizada.");
          resolve(next);
        },
        (error) => {
          const messages = {
            1: "Permita o acesso à localização nas definições do navegador.",
            2: "Não foi possível determinar a localização.",
            3: "O pedido de localização expirou. Tente novamente."
          };
          setGpsStatus(messages[error.code] || "Não foi possível obter a localização.");
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
    });
  }

  async function copyShareLink() {
    const link = makeShareUrl();
    try {
      await navigator.clipboard.writeText(link);
      setShareNotice("Link copiado. Já pode enviá-lo aos seus contactos.");
    } catch {
      setShareNotice(`Copie este link: ${link}`);
    }
  }

  async function shareLocation() {
    const updatedPosition = await getCurrentLocation();
    const link = makeShareUrl(updatedPosition || gps);
    const message =
      `Acompanhe a minha viagem Nzila: ${origin?.name} → ${destination?.name}. ` +
      `Motorista: ${selected.driver}, viatura ${selected.car}, matrícula ${selected.plate}. ` +
      `Última localização: ${(updatedPosition || gps)[0].toFixed(5)}, ${(updatedPosition || gps)[1].toFixed(5)}. ` +
      `Link: ${link}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Acompanhar viagem Nzila",
          text: message,
          url: link
        });
        setShareNotice("Menu de partilha aberto.");
      } catch (error) {
        if (error.name !== "AbortError") {
          setShareNotice("Não foi possível abrir a partilha. Use Copiar link.");
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(link);
        setShareNotice("Link copiado. Já pode enviá-lo aos seus contactos.");
      } catch {
        setShareNotice(`Copie este link: ${link}`);
      }
    }
  }

  function pay(kind) {
    const amount = kind === "first" ? half : total - half;
    if (kind === "first") {
      if (wallet < half) {
        setPaymentOpen(false);
        setTopupOpen(true);
        return;
      }
      setWallet((value) => value - half);
      setCarProgress(0);
      setStage("in_transit");
    } else {
      if (finalMethod === "automatic" && wallet < amount) {
        setPaymentOpen(false);
        setTopupOpen(true);
        return;
      }
      if (finalMethod === "automatic") {
        setWallet((value) => value - amount);
      }
      setStage("final_receipt");
    }

    const receiptData = {
      kind,
      receiptNumber: `REC-${tripId}-${kind === "first" ? "01" : "02"}`,
      tripId,
      amount,
      total,
      amountPaid: kind === "first" ? half : total,
      pending: kind === "first" ? total - half : 0,
      method: kind === "first" ? "Código QR (simulação)" : finalMethod === "automatic" ? "Carteira Nzila (simulação)" : "Código QR (simulação)",
      status: kind === "first" ? "50% Pago • 50% Pendente" : "Viagem liquidada • 100% Pago",
      date: new Date().toLocaleString("pt-PT"),
      origin: origin?.name || "Não indicado",
      destination: destination?.name || "Não indicado",
      driver: selected?.driver || "Não indicado",
      company: selected?.company || "Nzila",
      car: selected?.car || "Não indicado",
      plate: selected?.plate || "Não indicado"
    };
    setReceipt(receiptData);
    setPaymentOpen(false);
    setReceiptOpen(true);
  }

function arriveAtDestination() {
  setStage("arrival_confirm");

  if (route?.geometry?.coordinates?.length) {
    const [lng, lat] = route.geometry.coordinates.at(-1);
    setGps([lat, lng]);
    setGpsStatus("Localização final confirmada no destino.");
  }
}

function confirmSafeArrival() {
  setStage("completed");
  setArrivalSimulated(true);
  setShareNotice(
    "Nzila — Chegada confirmada! O passageiro chegou ao destino em segurança."
  );
}
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
        <header className="border-b border-slate-200 bg-white px-4 py-3">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <Logo />
            <span className="text-sm font-semibold text-slate-700">
              Acompanhamento Nzila
            </span>
          </div>
        </header>

        <main className="mx-auto grid max-w-6xl gap-4 p-4 lg:grid-cols-[1.2fr_.8fr]">
          <section className="rounded-2xl border border-slate-200 bg-white p-2">
            <MapView
              origin={origin}
              destination={destination}
              route={route}
              carPosition={currentCarPosition}
              showCar={true}
              heightClass="h-[65vh] min-h-[430px]"
            />
          </section>

          <section className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Radio size={16} /> Acompanhamento da viagem
              </div>
              <h1 className="mt-2 text-xl font-bold">Viagem Nzila</h1>
              <p className="mt-1 text-sm text-slate-500">
                {origin?.name} → {destination?.name}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-slate-400">Motorista</p>
                  <b>{selected.driver}</b>
                </div>
                <div>
                  <p className="text-slate-400">Matrícula</p>
                  <b>{selected.plate}</b>
                </div>
                <div>
                  <p className="text-slate-400">Viatura</p>
                  <b>{params.get("marca") || selected.car}</b>
                </div>
                <div>
                  <p className="text-slate-400">Última localização</p>
                  <b>{gps[0].toFixed(5)}, {gps[1].toFixed(5)}</b>
                </div>
              </div>
              <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                Esta ligação apresenta a última localização enviada. Para
                acompanhamento GPS realmente ao vivo, a aplicação precisa de
                um serviço de servidor em tempo real.
              </p>
            </div>

            <button
              onClick={() => setSosOpen(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-4 font-bold text-white"
            >
              <ShieldAlert /> SOS — Preciso de ajuda
            </button>
          </section>
        </main>

        {sosOpen && (
          <Modal title="Emergência Nzila" close={() => setSosOpen(false)}>
            <SOSPanel
              selected={selected}
              message={sosMessage}
              send={externalShare}
            />
          </Modal>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <header className="sticky top-0 z-[1000] border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4">
          <Logo />

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setTopupOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-50 sm:text-sm"
            >
              <Wallet size={16} />
              <span>{wallet.toLocaleString("pt-PT")} Kz</span>
            </button>

            <div className="flex rounded-xl bg-slate-100 p-1 text-xs sm:text-sm">
              <button
                onClick={() => setMode("passenger")}
                className={`rounded-lg px-3 py-2 ${
                  mode === "passenger"
                    ? "bg-white font-semibold shadow-sm"
                    : "text-slate-500"
                }`}
              >
                Passageiro
              </button>
              <button
                onClick={() => setMode("driver")}
                className={`rounded-lg px-3 py-2 ${
                  mode === "driver"
                    ? "bg-white font-semibold shadow-sm"
                    : "text-slate-500"
                }`}
              >
                Motorista
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-7">
        <div className="mx-auto max-w-3xl">
          <p className="mb-3 text-center text-xs text-slate-400">
            Nzila começa em ti.
          </p>

          {mode === "passenger" ? (
            <>
              {stage === "search" && (
                <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                  <div className="mb-5 flex items-center gap-2">
                    <div className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100">
                      <Route size={18} />
                    </div>
                    <div>
                      <h1 className="text-lg font-bold">Onde vamos?</h1>
                      <p className="text-xs text-slate-500">
                        Compare operadores numa só viagem.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-500">
                        PARTIDA
                      </span>
                      <div className="relative mt-1">
                        <MapPin
                          size={16}
                          className="absolute left-3 top-3 text-slate-400"
                        />
                        <select
                          value={origin?.name || ""}
                          onChange={(event) => {
                            setOrigin(
                              PLACES.find(
                                (place) => place.name === event.target.value
                              )
                            );
                            setRoute(null);
                            setOffers([]);
                          }}
                          className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-3 text-sm"
                        >
                          {PLACES.map((place) => (
                            <option key={place.name} value={place.name}>
                              {place.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </label>

                    <label className="block">
                      <span className="text-xs font-semibold text-slate-500">
                        DESTINO
                      </span>
                      <div className="relative mt-1">
                        <Navigation
                          size={16}
                          className="absolute left-3 top-3 text-slate-400"
                        />
                        <select
                          value={destination?.name || ""}
                          onChange={(event) => {
                            setDestination(
                              PLACES.find(
                                (place) => place.name === event.target.value
                              )
                            );
                            setRoute(null);
                            setOffers([]);
                          }}
                          className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-3 text-sm"
                        >
                          {PLACES.map((place) => (
                            <option key={place.name} value={place.name}>
                              {place.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </label>
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="flex items-center gap-2 text-sm font-semibold">
                        <Users size={16} /> Contactos de confiança
                      </p>
                      <button
                        onClick={() => setFamilyEdit((value) => !value)}
                        className="text-xs text-slate-500 underline"
                      >
                        {familyEdit ? "Concluir" : "Editar contactos"}
                      </button>
                    </div>

                    {familyEdit ? (
                      <div className="space-y-2">
                        {family.map((phone, index) => (
                          <input
                            key={index}
                            value={phone}
                            onChange={(event) =>
                              setFamily((current) =>
                                current.map((value, itemIndex) =>
                                  itemIndex === index
                                    ? event.target.value
                                    : value
                                )
                              )
                            }
                            placeholder={`Contacto ${index + 1} (ex.: +244923000111)`}
                            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                          />
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">
                        {family.filter(Boolean).length} contacto(s) configurado(s)
                      </p>
                    )}
                  </div>

                  <button
                    disabled={routeLoading}
                    onClick={comparePrices}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] py-3.5 font-semibold text-white disabled:opacity-60"
                  >
                    {routeLoading ? (
                      <RefreshCw className="animate-spin" size={18} />
                    ) : (
                      <Search size={18} />
                    )}
                    {routeLoading ? "A calcular rota..." : "Comparar Preços"}
                  </button>

                  {routeError && (
                    <p className="mt-3 text-sm text-red-600">{routeError}</p>
                  )}
                </section>
              )}

              {stage === "search" && (
                <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-2">
                  <div className="mb-2 flex items-center justify-between px-2 pt-1 text-xs text-slate-500">
                    <span>Mapa de Luanda</span>
                    <span className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#0F172A]" /> Partida
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="h-2.5 w-2.5 rounded-full bg-rose-600" /> Chegada
                      </span>
                    </span>
                  </div>
                  <MapView
                    origin={origin}
                    destination={destination}
                    route={route}
                    heightClass="h-[360px]"
                  />
                </section>
              )}

              {offers.length > 0 && stage === "search" && (
                <section className="mt-5">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div>
                      <h2 className="font-bold">Ofertas disponíveis</h2>
                      <p className="text-xs text-slate-500">
                        {routeKm.toFixed(1)} km por estrada ·{" "}
                        {Math.round(route.duration / 60)} min estimados
                      </p>
                    </div>
                    <span className="text-xs text-slate-500">
                      {offers.length} operadores
                    </span>
                  </div>

                  <div className="mb-3 grid grid-cols-3 gap-2">
                    {[
                      ["cheap", "Mais barato"],
                      ["fast", "Mais rápido"],
                      ["comfort", "Mais confortável"]
                    ].map(([value, label]) => (
                      <button
                        key={value}
                        onClick={() => setFilter(value)}
                        className={`rounded-xl border px-2 py-2.5 text-xs font-semibold ${
                          filter === value
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-200 bg-white text-slate-600"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3">
                    {sortedOffers.map((offer, index) => (
                      <article
                        key={offer.company}
                        className={`rounded-2xl border bg-white p-4 ${
                          index === 0
                            ? "border-slate-900 ring-1 ring-slate-900/10"
                            : "border-slate-200"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-bold">{offer.company}</h3>
                              {index === 0 && (
                                <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-black tracking-wide">
                                  {filterLabel}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                              {offer.category}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-extrabold">
                              {money(offer.price)}
                            </p>
                            <p className="text-xs text-slate-500">
                              Total estimado
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 grid grid-cols-3 gap-2 text-xs text-slate-600">
                          <div className="flex items-center gap-1">
                            <Clock3 size={14} /> {offer.eta} min
                          </div>
                          <div className="flex items-center gap-1">
                            <Star size={14} /> {offer.rating.toFixed(1)}
                          </div>
                          <div className="flex items-center gap-1">
                            <Users size={14} />{" "}
                            {["Básico", "Médio", "Superior"][offer.comfort - 1]}
                          </div>
                        </div>

                        <button
                          onClick={() => callRide(offer)}
                          className={`mt-4 w-full rounded-xl py-3 text-sm font-semibold ${
                            index === 0
                              ? "bg-[#0F172A] text-white"
                              : "bg-slate-100 text-slate-900 hover:bg-slate-200"
                          }`}
                        >
                          Chamar {offer.company}
                        </button>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {["driver_arriving", "in_transit", "arrival_confirm", "final_receipt"].includes(stage) && (
                <RideFlow
                  stage={stage}
                  setStage={setStage}
                  selected={selected}
                  origin={origin}
                  destination={destination}
                  route={route}
                  carRoute={stage === "driver_arriving" ? approachRoute : null}
                  routeKm={routeKm}
                  carProgress={carProgress}
                  currentCarPosition={currentCarPosition}
                  gps={gps}
                  setGps={setGps}
                  gpsStatus={gpsStatus}
                  setGpsStatus={setGpsStatus}
                  arrivalSimulated={arrivalSimulated}
                  setArrivalSimulated={setArrivalSimulated}
                  total={total}
                  half={half}
                  wallet={wallet}
                  setPaymentOpen={setPaymentOpen}
                  setPaymentKind={setPaymentKind}
                  setSosOpen={setSosOpen}
                  setShareOpen={setShareOpen}
                  shareLocation={shareLocation}
                  getCurrentLocation={getCurrentLocation}
                  copyShareLink={copyShareLink}
                  family={family}
                  externalShare={externalShare}
                  familyMessage={familyMessage}
                  finalMethod={finalMethod}
                  setFinalMethod={setFinalMethod}
                  tripId={tripId}
                  receipt={receipt}
                />
              )}
            </>
          ) : (
            <DriverPanel
              selected={selected}
              setSelected={setSelected}
              origin={origin}
              destination={destination}
              total={total}
              half={half}
              receipt={receipt}
              setStage={setStage}
              setMode={setMode}
              setSosOpen={setSosOpen}
              tripId={tripId}
              qrToken={qrToken}
            />
          )}
        </div>
      </main>

      <footer className="mt-10 border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-5 text-center text-xs text-slate-500">
          Nzila · Mobilidade em Luanda · Contactos para parcerias: 935259780
        </div>
      </footer>

      {paymentOpen && (
        <Modal
          title={paymentKind === "first" ? "Pagamento inicial — 50%" : "Liquidação final — 50%"}
          close={() => setPaymentOpen(false)}
        >
          <div className="text-center">
            <div className="inline-flex rounded-2xl bg-slate-50 p-4">
              <QRCodeSVG
                value={`NZILA|${tripId}|${paymentKind}|${paymentKind === "first" ? half : total - half}|${qrToken}`}
                size={190}
                level="H"
                includeMargin
              />
            </div>
            <p className="mt-3 text-2xl font-bold">
              {money(paymentKind === "first" ? half : total - half)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Referência: {tripId}</p>
            <p className="mt-4 text-sm text-slate-600">
              Código QR demonstrativo para simular a experiência de pagamento.
            </p>
            <button
              onClick={() => pay(paymentKind)}
              className="mt-5 w-full rounded-xl bg-slate-900 py-3 font-semibold text-white"
            >
              Simular pagamento de 50%
            </button>
            <p className="mt-3 text-[11px] text-slate-400">
              Não é uma transacção bancária real e não debita uma conta Multicaixa.
            </p>
          </div>
        </Modal>
      )}

      {receiptOpen && receipt && (
        <Modal title="Recibo digital Nzila" close={() => setReceiptOpen(false)}>
          <style>{`@media print { body * { visibility: hidden !important; } #nzila-digital-receipt, #nzila-digital-receipt * { visibility: visible !important; } #nzila-digital-receipt { position: absolute; inset: 0; width: 100%; padding: 24px; background: white; } .nzila-receipt-actions { display: none !important; } }`}</style>
          <div id="nzila-digital-receipt" className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-center">
              <div className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-slate-900 text-xl font-black text-white">N</div>
              <h3 className="mt-2 text-xl font-black tracking-tight">nzila<span className="text-emerald-500">.</span></h3>
              <p className="text-xs text-slate-500">Recibo digital de pagamento</p>
              <p className="mt-3 text-xs font-semibold text-slate-700">{receipt.receiptNumber}</p>
              <p className="text-[11px] text-slate-400">Viagem: {receipt.tripId}</p>
            </div>
            <div className="my-4 border-t border-dashed border-slate-300" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between gap-3"><span className="text-slate-500">Data</span><b className="text-right">{receipt.date}</b></div>
              <div className="flex justify-between gap-3"><span className="text-slate-500">Percurso</span><b className="text-right">{receipt.origin} → {receipt.destination}</b></div>
              <div className="flex justify-between gap-3"><span className="text-slate-500">Operador</span><b className="text-right">{receipt.company}</b></div>
              <div className="flex justify-between gap-3"><span className="text-slate-500">Motorista</span><b className="text-right">{receipt.driver}</b></div>
              <div className="flex justify-between gap-3"><span className="text-slate-500">Viatura</span><b className="text-right">{receipt.car}</b></div>
              <div className="flex justify-between gap-3"><span className="text-slate-500">Matrícula</span><b className="text-right">{receipt.plate}</b></div>
            </div>
            <div className="my-4 border-t border-dashed border-slate-300" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Valor da viagem</span><b>{money(receipt.total)}</b></div>
              <div className="flex justify-between"><span className="text-slate-500">Pagamento desta etapa</span><b>{money(receipt.amount)}</b></div>
              <div className="flex justify-between"><span className="text-slate-500">Total pago</span><b>{money(receipt.amountPaid)}</b></div>
              <div className="flex justify-between"><span className="text-slate-500">Saldo pendente</span><b>{money(receipt.pending)}</b></div>
              <div className="flex justify-between"><span className="text-slate-500">Método</span><b className="text-right">{receipt.method}</b></div>
              <div className="flex justify-between"><span className="text-slate-500">Estado</span><b className={receipt.pending === 0 ? "text-emerald-700" : "text-amber-700"}>{receipt.status}</b></div>
            </div>
            <div className="mt-5 flex flex-col items-center border-t border-slate-100 pt-4">
              <QRCodeSVG value={`NZILA-RECIBO|${receipt.receiptNumber}|${receipt.tripId}|${receipt.amountPaid}|${receipt.pending}`} size={104} level="M" includeMargin />
              <p className="mt-2 text-center text-[10px] text-slate-400">Código de referência demonstrativo. Pagamento não bancário real.</p>
              <p className="mt-1 text-center text-[10px] text-slate-400">Nzila · Mobilidade em Luanda</p>
            </div>
          </div>
          <div className="nzila-receipt-actions mt-4 grid grid-cols-2 gap-2">
            <button onClick={() => window.print()} className="rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white">Imprimir / Guardar PDF</button>
            <button onClick={() => setReceiptOpen(false)} className="rounded-xl border border-slate-200 py-3 text-sm font-semibold">Continuar</button>
          </div>
        </Modal>
      )}

      {sosOpen && (
        <Modal title="Painel de Emergência" close={() => setSosOpen(false)}>
          <SOSPanel selected={selected} message={sosMessage} send={externalShare} />
        </Modal>
      )}

      {shareOpen && (
        <Modal title="Partilhar localização da viagem" close={() => setShareOpen(false)}>
          <div className="space-y-3">
            <p className="text-sm text-slate-600">
              Actualize a sua localização e partilhe a ligação com alguém de confiança.
            </p>
            <button
              onClick={getCurrentLocation}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold"
            >
              <LocateFixed size={17} /> Actualizar GPS
            </button>
            <p className="text-xs text-slate-500">{gpsStatus}</p>
            <button
              onClick={shareLocation}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-3 text-sm font-bold text-white"
            >
              <Share2 size={17} /> Partilhar localização
            </button>
            <button
              onClick={copyShareLink}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold"
            >
              <Copy size={17} /> Copiar link de acompanhamento
            </button>
            {shareNotice && (
              <p className="break-all rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                {shareNotice}
              </p>
            )}
            <div className="border-t border-slate-100 pt-3">
              <p className="mb-2 text-xs font-semibold text-slate-500">
                CONTACTOS DE CONFIANÇA
              </p>
              {family.filter(Boolean).map((phone, index) => (
                <div key={`${phone}-${index}`} className="mb-2 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => externalShare("wa", phone, familyMessage)}
                    className="rounded-lg bg-green-600 py-2 text-xs font-semibold text-white"
                  >
                    WhatsApp · {phone}
                  </button>
                  <button
                    onClick={() => externalShare("sms", phone, familyMessage)}
                    className="rounded-lg border border-slate-200 py-2 text-xs font-semibold"
                  >
                    SMS · {phone}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </Modal>
      )}

      {topupOpen && (
        <Modal title="Carteira Nzila" close={() => setTopupOpen(false)}>
          <div className="text-center">
            <Wallet className="mx-auto" size={30} />
            <p className="mt-2 text-sm text-slate-500">Saldo disponível</p>
            <p className="mt-1 text-3xl font-black">{money(wallet)}</p>
            <p className="mt-4 text-xs text-slate-400">
              Reposição local apenas para demonstração.
            </p>
            <button
              onClick={() => {
                setWallet((value) => value + 10000);
                setTopupOpen(false);
              }}
              className="mt-4 w-full rounded-xl bg-slate-900 py-3 font-semibold text-white"
            >
              Adicionar 10.000 Kz (simulação)
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function RideFlow({
  stage,
  setStage,
  selected,
  origin,
  destination,
  route,
  carRoute,
  routeKm,
  carProgress,
  currentCarPosition,
  gps,
  setGps,
  gpsStatus,
  setGpsStatus,
  arrivalSimulated,
  setArrivalSimulated,
  total,
  half,
  wallet,
  setPaymentOpen,
  setPaymentKind,
  setSosOpen,
  setShareOpen,
  shareLocation,
  getCurrentLocation,
  copyShareLink,
  family,
  externalShare,
  familyMessage,
  finalMethod,
  setFinalMethod,
  tripId,
  receipt
}) {
  const remaining = arrivalSimulated ? 0 : 4;

  return (
    <div className="mt-4 space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs text-slate-500">Estado da viagem</p>
            <h2 className="text-lg font-bold">
              {stage === "driver_arriving"
                ? "Motorista a caminho"
                : stage === "in_transit"
                ? "Em viagem"
                : stage === "arrival_confirm"
                ? "Chegada ao destino"
                : "Viagem concluída"}
            </h2>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs">{tripId}</span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-xs text-slate-400">Partida</p>
            <b>{origin?.name}</b>
          </div>
          <div>
            <p className="text-xs text-slate-400">Destino</p>
            <b>{destination?.name}</b>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-2">
        <MapView
          origin={origin}
          destination={destination}
          route={route}
          carRoute={carRoute}
          carPosition={currentCarPosition}
          showCar={stage === "driver_arriving" || stage === "in_transit" || stage === "arrival_confirm"}
          heightClass="h-[340px]"
        />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold">{selected.company}</h3>
            <p className="text-xs text-slate-500">{selected.category}</p>
          </div>
          <div className="text-right">
            <p className="font-bold">{money(total)}</p>
            <p className="text-xs text-slate-500">{routeKm.toFixed(1)} km</p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-y-2 text-sm">
          <div>
            <span className="text-xs text-slate-400">Motorista</span>
            <p className="font-semibold">{selected.driver}</p>
          </div>
          <div>
            <span className="text-xs text-slate-400">Matrícula</span>
            <p className="font-semibold">{selected.plate}</p>
          </div>
          <div>
            <span className="text-xs text-slate-400">Viatura</span>
            <p className="font-semibold">{selected.car} · {selected.color}</p>
          </div>
          <div>
            <span className="text-xs text-slate-400">Avaliação</span>
            <p className="font-semibold">★ {selected.rating}</p>
          </div>
        </div>
      </section>

      {stage === "driver_arriving" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2">
            <Clock3 size={18} />
            <b>Chegada estimada: {remaining} min</b>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {carRoute
              ? "A viatura está a deslocar-se pela estrada até ao ponto de recolha."
              : "A localizar a viatura e a calcular o percurso rodoviário..."}
          </p>
          {arrivalSimulated && (
            <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">
              A viatura chegou ao teu ponto de recolha.
            </p>
          )}
          {arrivalSimulated && (
            <button
              onClick={() => {
                setPaymentKind("first");
                setPaymentOpen(true);
              }}
              className="mt-2 w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white"
            >
              Já estou dentro do carro — Confirmar embarque
            </button>
          )}
        </section>
      )}

      {stage === "in_transit" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <b className="flex items-center gap-2">
              <Navigation size={16} /> Corrida em andamento
            </b>
            <span className="text-xs text-slate-500">GPS da viatura</span>
          </div>

          <div className="mt-3 rounded-xl bg-slate-50 p-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Concluído</span>
              <b>{Math.round(carProgress * 100)}%</b>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-emerald-600 transition-all duration-700" style={{ width: `${Math.round(carProgress * 100)}%` }} />
            </div>
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-slate-600">Km restantes</span>
              <b>{(routeKm * (1 - carProgress)).toFixed(1)} km</b>
            </div>
            <div className="mt-3 border-t border-slate-200 pt-3 text-xs text-slate-500">
              <b className="mb-1 block text-slate-700">GPS em tempo real (posição simulada da demonstração)</b>
              <div>Latitude: {currentCarPosition ? currentCarPosition[0].toFixed(6) : "A obter..."}</div>
              <div>Longitude: {currentCarPosition ? currentCarPosition[1].toFixed(6) : "A obter..."}</div>
            </div>
          </div>

          <div className="mt-3 flex justify-between rounded-xl bg-slate-50 p-3 text-sm">
            <span>1.º pagamento</span>
            <b>{money(half)} · Pago</b>
          </div>
          <div className="mt-2 flex justify-between rounded-xl bg-slate-50 p-3 text-sm">
            <span>Saldo pendente</span>
            <b>{money(total - half)}</b>
          </div>

          <button
            onClick={() => setShareOpen(true)}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold"
          >
            <Share2 size={17} /> Partilhar localização
          </button>
          <button
            onClick={getCurrentLocation}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold"
          >
            <LocateFixed size={17} /> Actualizar a minha localização
          </button>
          <p className="mt-2 text-xs text-slate-500">{gpsStatus}</p>

          <button
            onClick={() => {
              setGps([destination.lat, destination.lng]);
              setGpsStatus("Localização final simulada no destino.");
              setStage("arrival_confirm");
            }}
            className="mt-3 w-full rounded-xl bg-slate-900 py-3 font-semibold text-white"
          >
            Simular chegada ao destino
          </button>
        </section>
      )}

      {stage === "arrival_confirm" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
          <h3 className="font-bold">Chegaste ao destino?</h3>
          <p className="mt-1 text-sm text-slate-500">
            Confirma a chegada para concluir o pagamento e emitir o recibo final.
          </p>

          <div className="mt-4">
            <label className="text-xs text-slate-500">Liquidação dos 50% finais</label>
            <div className="mt-2 flex gap-2">
              <button
                onClick={() => setFinalMethod("qr")}
                className={`flex-1 rounded-lg border py-2 text-sm ${
                  finalMethod === "qr"
                    ? "border-slate-900 bg-slate-50 font-semibold"
                    : "border-slate-200"
                }`}
              >
                Código QR
              </button>
              <button
                onClick={() => setFinalMethod("automatic")}
                className={`flex-1 rounded-lg border py-2 text-sm ${
                  finalMethod === "automatic"
                    ? "border-slate-900 bg-slate-50 font-semibold"
                    : "border-slate-200"
                }`}
              >
                Carteira Nzila
              </button>
            </div>
          </div>

          <button
            onClick={() => {
              setPaymentKind("final");
              setPaymentOpen(true);
            }}
            className="mt-4 w-full rounded-xl bg-green-600 py-3 font-bold text-white"
          >
            Eu cheguei segura/o — Liquidar
          </button>
        </section>
      )}

      {stage === "final_receipt" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 text-center">
          <CheckCircle2 className="mx-auto text-green-600" size={38} />
          <h3 className="mt-2 text-xl font-bold">Viagem concluída</h3>
          <p className="mt-1 text-sm text-slate-500">Recibo final · {tripId}</p>
          <div className="my-4 space-y-2 rounded-xl bg-slate-50 p-4 text-left text-sm">
            <div className="flex justify-between">
              <span>Total</span><b>{money(total)}</b>
            </div>
            <div className="flex justify-between">
              <span>Pago nesta etapa</span><b>{money(total - half)}</b>
            </div>
            <div className="flex justify-between">
              <span>Estado</span><b className="text-green-700">100% Pago</b>
            </div>
          </div>
          {receipt?.date && (
            <p className="text-xs text-slate-500">Data: {receipt.date}</p>
          )}
          <button
            onClick={() => window.location.assign(window.location.pathname)}
            className="mt-4 w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white"
          >
            Nova viagem
          </button>
        </section>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setSosOpen(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-red-600 py-3 text-sm font-bold text-white"
        >
          <ShieldAlert size={17} /> SOS
        </button>
        <a
          href={`tel:${selected.phone}`}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold"
        >
          <Phone size={16} /> Ligar motorista
        </a>
      </div>
    </div>
  );
}

function DriverPanel({
  selected,
  setSelected,
  origin,
  destination,
  total,
  half,
  receipt,
  setStage,
  setMode,
  setSosOpen,
  tripId,
  qrToken
}) {
  const [showQR, setShowQR] = useState(false);
  const driver = selected || DRIVERS[0];

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2">
          <CarFront size={20} />
          <h1 className="text-lg font-bold">Painel do Motorista</h1>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Gestão operacional e financeira demonstrativa.
        </p>

        <label className="mt-4 block text-xs font-semibold text-slate-500">
          PERFIL DO MOTORISTA
        </label>
        <select
          value={driver.company}
          onChange={(event) =>
            setSelected(
              DRIVERS.find((item) => item.company === event.target.value) ||
                DRIVERS[0]
            )
          }
          className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm"
        >
          {DRIVERS.map((item) => (
            <option key={item.company} value={item.company}>
              {item.company} — {item.driver}
            </option>
          ))}
        </select>

        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div><p className="text-xs text-slate-400">Viatura</p><b>{driver.car}</b></div>
          <div><p className="text-xs text-slate-400">Matrícula</p><b>{driver.plate}</b></div>
          <div><p className="text-xs text-slate-400">Avaliação</p><b>★ {driver.rating}</b></div>
          <div><p className="text-xs text-slate-400">Telefone</p><b>{driver.phone}</b></div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold">Corrida atribuída</h2>
        <p className="mt-1 text-xs text-slate-500">
          {origin?.name} → {destination?.name}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Total da corrida</p>
            <b className="text-lg">{money(total)}</b>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Primeiros 50%</p>
            <b className="text-lg">{money(receipt?.kind === "first" ? half : 0)}</b>
          </div>
        </div>
        <div className="mt-3 flex justify-between text-sm">
          <span>50% pendente</span><b>{money(total - half)}</b>
        </div>
        <button
          onClick={() => setShowQR((value) => !value)}
          className="mt-4 w-full rounded-xl bg-slate-900 py-3 font-semibold text-white"
        >
          Apresentar Código QR ao passageiro
        </button>
        {showQR && (
          <div className="mt-4 text-center">
            <QRCodeSVG value={`NZILA|${tripId}|${qrToken}|${half}`} size={180} />
            <p className="mt-2 text-xs text-slate-500">
              Referência {tripId} · {money(half)}
            </p>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold">Controlo da viagem</h2>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              setMode("passenger");
              setStage("driver_arriving");
            }}
            className="rounded-xl bg-slate-100 py-3 text-sm font-semibold"
          >
            A caminho
          </button>
          <button
            onClick={() => {
              setMode("passenger");
              setStage("in_transit");
            }}
            className="rounded-xl bg-slate-100 py-3 text-sm font-semibold"
          >
            Em viagem
          </button>
        </div>
        <button
          onClick={() => setSosOpen(true)}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-3 font-bold text-white"
        >
          <ShieldAlert size={17} /> SOS do Motorista
        </button>
      </section>
    </div>
  );
}

function SOSPanel({ selected, message, send }) {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-800">
        <b>Emergência activa.</b>
        <p className="mt-1 text-xs">
          A mensagem inclui os dados da viatura e a última localização disponível.
        </p>
      </div>

      <button
        onClick={() => send("wa", CENTRAL, message)}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-3 text-sm font-bold text-white"
      >
        <MessageCircle size={17} /> Enviar SOS WhatsApp — Central Nzila
      </button>
      <button
        onClick={() => send("sms", CENTRAL, message)}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold"
      >
        <Phone size={17} /> Enviar SMS — Central Nzila
      </button>
      <button
        onClick={() => send("wa", selected.operator, message)}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-3 text-sm font-bold text-white"
      >
        <MessageCircle size={17} /> Enviar SOS WhatsApp — {selected.company}
      </button>
      <button
        onClick={() => send("sms", selected.operator, message)}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold"
      >
        <Phone size={17} /> Enviar SMS — {selected.company}
      </button>

      <p className="text-[11px] text-slate-400">
        O envio depende da aplicação de mensagens e da confirmação do utilizador.
        Esta demonstração não substitui os serviços de emergência.
      </p>
    </div>
  );
}

export default App;


