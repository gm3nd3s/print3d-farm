import { useState, useEffect, useCallback, useRef } from "react";
import {
  Package, Upload, Printer, BarChart3, Clock, CheckCircle2, AlertCircle,
  Play, Pause, Settings, ChevronRight, ChevronDown, ArrowLeft, Truck,
  CreditCard, Eye, Trash2, Plus, Search, Filter, RefreshCw, Layers, Box,
  Droplets, Zap, TrendingUp, Users, DollarSign, FileText, Star, X, Menu,
  Home, ShoppingCart, Bell, Sun, Maximize2, RotateCw, Check, ArrowRight,
  Shield, Award, Cpu, Wrench, MessageCircle, Phone, Mail, MapPin, Globe,
  Heart, ThumbsUp, Lightbulb, Target, Rocket, ChevronUp, ExternalLink, Info,
  Paintbrush, Sparkles, Smartphone, Landmark, Copy, AlertTriangle, Cookie,
  Scale, Timer, BarChart2, Share2
} from "lucide-react";

/* ================================================================
   DESIGN TOKENS
   ================================================================ */
const T = {
  primary: "#6C63FF",
  primaryDark: "#5A52D5",
  dark: "#0F0F1A",
  text: "#1A1A2E",
  textMuted: "#6B7280",
  bg: "#F7F8FC",
  card: "#FFFFFF",
  border: "#E5E7EB",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
  purple: "#8B5CF6",
  radius: 16,
  shadow: "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
  shadowLg: "0 10px 40px rgba(0,0,0,0.08)",
};

/* ================================================================
   PRICING ENGINE
   ================================================================ */
const MATERIALS = {
  fdm: {
    label: "FDM (Filamento)", icon: "🔥",
    materials: {
      pla: { name: "PLA", density: 1.24, pricePerKg: 22, color: "#10B981", speed: 60, desc: "Biodegradável, fácil de imprimir, ideal para protótipos e peças decorativas" },
      petg: { name: "PETG", density: 1.27, pricePerKg: 28, color: "#3B82F6", speed: 50, desc: "Resistente, flexível, food-safe — perfeito para uso funcional" },
      abs: { name: "ABS", density: 1.04, pricePerKg: 25, color: "#F59E0B", speed: 55, desc: "Resistente ao calor e impacto, ideal para peças mecânicas" },
      asa: { name: "ASA", density: 1.07, pricePerKg: 32, color: "#8B5CF6", speed: 50, desc: "Resistente UV, perfeito para uso exterior" },
      tpu: { name: "TPU 95A", density: 1.21, pricePerKg: 38, color: "#EC4899", speed: 30, desc: "Flexível e resistente ao desgaste, tipo borracha" },
      nylon: { name: "Nylon PA12", density: 1.01, pricePerKg: 45, color: "#6B7280", speed: 40, desc: "Máxima resistência mecânica, peças de engenharia" },
    },
    qualities: {
      draft: { name: "Rascunho", layer: 0.3, factor: 0.7, time: 0.6 },
      standard: { name: "Standard", layer: 0.2, factor: 1.0, time: 1.0 },
      quality: { name: "Qualidade", layer: 0.12, factor: 1.4, time: 1.6 },
      ultra: { name: "Ultra HD", layer: 0.08, factor: 1.8, time: 2.4 },
    },
    infills: { 10: { name: "10% Leve", f: 0.75 }, 20: { name: "20% Standard", f: 1.0 }, 40: { name: "40% Forte", f: 1.3 }, 60: { name: "60% Muito Forte", f: 1.55 }, 100: { name: "100% Sólido", f: 2.1 } },
  },
  sla: {
    label: "SLA (Resina)", icon: "💎",
    materials: {
      standard: { name: "Standard", density: 1.12, pricePerKg: 45, color: "#64748B", speed: 35, desc: "Boa definição e acabamento, uso geral" },
      tough: { name: "Tough", density: 1.18, pricePerKg: 65, color: "#334155", speed: 30, desc: "Resistente a impacto, comportamento tipo ABS" },
      flexible: { name: "Flexível", density: 1.15, pricePerKg: 72, color: "#14B8A6", speed: 28, desc: "Shore 50A-80A, substituto de borracha" },
      castable: { name: "Castable", density: 1.10, pricePerKg: 95, color: "#EAB308", speed: 25, desc: "Para fundição e joalharia, sem resíduos" },
      dental: { name: "Dental", density: 1.20, pricePerKg: 120, color: "#86EFAC", speed: 25, desc: "Biocompatível e certificada" },
      clear: { name: "Clear", density: 1.13, pricePerKg: 55, color: "#7DD3FC", speed: 32, desc: "Transparente, qualidade ótica" },
    },
    qualities: {
      standard: { name: "50μm", layer: 0.05, factor: 1.0, time: 1.0 },
      quality: { name: "25μm", layer: 0.025, factor: 1.5, time: 1.8 },
    },
    infills: { hollow: { name: "Oco", f: 0.4 }, standard: { name: "Standard", f: 0.6 }, solid: { name: "Sólido", f: 1.0 } },
  },
};

const COLORS_FDM_ALL = [
  { n: "Branco", h: "#F5F5F5" }, { n: "Preto", h: "#1A1A1A" }, { n: "Cinza", h: "#9CA3AF" },
  { n: "Vermelho", h: "#EF4444" }, { n: "Azul", h: "#3B82F6" }, { n: "Verde", h: "#10B981" },
  { n: "Amarelo", h: "#FBBF24" }, { n: "Laranja", h: "#F97316" }, { n: "Rosa", h: "#EC4899" }, { n: "Roxo", h: "#8B5CF6" },
];
const COLORS_FDM_BASIC = [
  { n: "Branco", h: "#F5F5F5" }, { n: "Preto", h: "#1A1A1A" }, { n: "Cinza", h: "#9CA3AF" },
];
const MATERIALS_BASIC_COLORS = ["abs", "asa", "nylon"];

const COLORS_SLA = [
  { n: "Cinza", h: "#9CA3AF" }, { n: "Preto", h: "#1A1A1A" }, { n: "Branco", h: "#F5F5F5" },
  { n: "Transparente", h: "linear-gradient(135deg, #E0F2FE 0%, #FFFFFF 50%, #BFDBFE 100%)" },
];

/* ================================================================
   FINISHING OPTIONS
   ================================================================ */
const FINISHES = {
  fdm: {
    none: { name: "Sem acabamento", desc: "Peça tal como sai da impressora", icon: "📦", mult: 1.0 },
    sanding: { name: "Lixamento", desc: "Superfície suave, sem marcas de camada", icon: "✨", mult: 1.40 },
    painting: { name: "Pintura", desc: "Cor personalizada, acabamento profissional", icon: "🎨", mult: 1.75 },
    smoothing: { name: "Acetone Smoothing", desc: "Superfície lisa tipo injeção (ABS/ASA)", icon: "💎", mult: 1.35, only: ["abs", "asa"] },
  },
  sla: {
    none: { name: "Sem acabamento", desc: "Peça curada, suportes removidos", icon: "📦", mult: 1.0 },
    sanding: { name: "Lixamento", desc: "Superfície extra suave", icon: "✨", mult: 1.35 },
    painting: { name: "Pintura", desc: "Cor personalizada, acabamento premium", icon: "🎨", mult: 1.70 },
    polish: { name: "Polimento", desc: "Acabamento transparente/brilhante", icon: "💎", mult: 1.30 },
  },
};

/* ================================================================
   DFM ANALYSIS
   ================================================================ */
function analyzeDFM(fd, tech) {
  const warnings = [];
  if (!fd) return warnings;
  const { dim, vol, tri } = fd;
  if (dim.x < 0.1 || dim.y < 0.1 || dim.z < 0.1) warnings.push({ level: "error", msg: "Paredes muito finas detectadas — verifique o modelo" });
  if (vol < 0.5) warnings.push({ level: "warn", msg: "Peça muito pequena — verifique a escala do modelo" });
  const maxDim = tech === "sla" ? 20 : 40;
  if (dim.x > maxDim || dim.y > maxDim || dim.z > maxDim) warnings.push({ level: "error", msg: `Peça excede o volume de impressão ${tech.toUpperCase()} (máx ${maxDim}cm)` });
  if (tri < 100) warnings.push({ level: "warn", msg: "Baixa resolução do modelo — pode apresentar artefactos" });
  if (tri > 500000) warnings.push({ level: "info", msg: "Modelo muito detalhado — o tempo de processamento pode ser maior" });
  return warnings;
}

/* ================================================================
   3D VIEWER COMPONENT
   ================================================================ */
function STLViewer({ stlBuffer, color = "#6C63FF", height = 300 }) {
  const containerRef = useRef(null);
  const sceneRef = useRef({});
  const mouseRef = useRef({ isDown: false, prevX: 0, prevY: 0, rotX: -0.5, rotY: 0.4 });
  const [threeLoaded, setThreeLoaded] = useState(false);
  const [viewerError, setViewerError] = useState(false);

  // Load Three.js from CDN
  useEffect(() => {
    if (window.THREE) { setThreeLoaded(true); return; }
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.170.0/three.min.js";
    script.onload = () => setThreeLoaded(true);
    script.onerror = () => setViewerError(true);
    document.head.appendChild(script);
    return () => { try { document.head.removeChild(script); } catch {} };
  }, []);

  // Setup scene
  useEffect(() => {
    if (!threeLoaded || !stlBuffer || !containerRef.current) return;
    const THREE = window.THREE;
    const container = containerRef.current;
    const w = container.clientWidth, h = height;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);
    const backLight = new THREE.DirectionalLight(0xffffff, 0.3);
    backLight.position.set(-5, -3, -5);
    scene.add(backLight);

    // Grid
    const grid = new THREE.GridHelper(20, 20, 0xdee2e6, 0xf1f3f5);
    scene.add(grid);

    // Parse STL to geometry
    try {
      const dv = new DataView(stlBuffer);
      const nt = dv.getUint32(80, true);
      const vertices = new Float32Array(nt * 9);
      const normals = new Float32Array(nt * 9);
      for (let i = 0; i < nt; i++) {
        const o = 84 + i * 50;
        const nx = dv.getFloat32(o, true), ny = dv.getFloat32(o + 4, true), nz = dv.getFloat32(o + 8, true);
        for (let v = 0; v < 3; v++) {
          const vo = o + 12 + v * 12;
          vertices[i * 9 + v * 3] = dv.getFloat32(vo, true);
          vertices[i * 9 + v * 3 + 1] = dv.getFloat32(vo + 4, true);
          vertices[i * 9 + v * 3 + 2] = dv.getFloat32(vo + 8, true);
          normals[i * 9 + v * 3] = nx;
          normals[i * 9 + v * 3 + 1] = ny;
          normals[i * 9 + v * 3 + 2] = nz;
        }
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
      geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
      geometry.computeBoundingBox();
      geometry.computeVertexNormals();

      // Center and scale
      const bbox = geometry.boundingBox;
      const center = new THREE.Vector3();
      bbox.getCenter(center);
      geometry.translate(-center.x, -center.y, -center.z);
      const size = new THREE.Vector3();
      bbox.getSize(size);
      const maxDim = Math.max(size.x, size.y, size.z);
      const scale = 6 / maxDim;
      geometry.scale(scale, scale, scale);
      geometry.translate(0, (size.y * scale) / 2, 0);

      const material = new THREE.MeshPhongMaterial({
        color: new THREE.Color(color),
        specular: 0x222222,
        shininess: 40,
        flatShading: false,
      });
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);
      sceneRef.current.mesh = mesh;
    } catch {
      setViewerError(true);
      return;
    }

    // Camera position
    camera.position.set(8, 6, 8);
    camera.lookAt(0, 2, 0);

    // Store refs
    sceneRef.current = { ...sceneRef.current, scene, camera, renderer };

    // Animate
    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const m = mouseRef.current;
      if (sceneRef.current.mesh) {
        sceneRef.current.mesh.rotation.y = m.rotY;
      }
      camera.position.x = 12 * Math.sin(m.rotY) * Math.cos(m.rotX);
      camera.position.y = 12 * Math.sin(-m.rotX) + 3;
      camera.position.z = 12 * Math.cos(m.rotY) * Math.cos(m.rotX);
      camera.lookAt(0, 2, 0);
      renderer.render(scene, camera);
    };
    animate();

    // Resize observer
    const ro = new ResizeObserver(() => {
      const nw = container.clientWidth;
      camera.aspect = nw / h;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, h);
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      renderer.dispose();
      container.innerHTML = "";
    };
  }, [threeLoaded, stlBuffer, color, height]);

  // Mouse handlers
  const onMouseDown = e => { mouseRef.current.isDown = true; mouseRef.current.prevX = e.clientX; mouseRef.current.prevY = e.clientY; };
  const onMouseMove = e => {
    if (!mouseRef.current.isDown) return;
    const dx = e.clientX - mouseRef.current.prevX;
    const dy = e.clientY - mouseRef.current.prevY;
    mouseRef.current.rotY += dx * 0.01;
    mouseRef.current.rotX = Math.max(-1.2, Math.min(1.2, mouseRef.current.rotX + dy * 0.01));
    mouseRef.current.prevX = e.clientX;
    mouseRef.current.prevY = e.clientY;
  };
  const onMouseUp = () => { mouseRef.current.isDown = false; };
  const onWheel = e => {
    e.preventDefault();
    // Simple zoom via FOV
    if (sceneRef.current.camera) {
      sceneRef.current.camera.fov = Math.max(20, Math.min(80, sceneRef.current.camera.fov + e.deltaY * 0.05));
      sceneRef.current.camera.updateProjectionMatrix();
    }
  };
  const resetView = () => { mouseRef.current.rotX = -0.5; mouseRef.current.rotY = 0.4; if (sceneRef.current.camera) { sceneRef.current.camera.fov = 45; sceneRef.current.camera.updateProjectionMatrix(); } };

  if (viewerError) return (
    <div style={{ height, background: "#F8FAFC", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", color: T.textMuted }}>
      <div style={{ textAlign: "center" }}><Eye size={32} style={{ marginBottom: 8, opacity: 0.4 }} /><div style={{ fontSize: 13 }}>Preview indisponível</div></div>
    </div>
  );

  return (
    <div style={{ position: "relative" }}>
      <div ref={containerRef} style={{ height, borderRadius: 14, overflow: "hidden", cursor: "grab", background: "#F8FAFC" }}
        onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp} onMouseLeave={onMouseUp} onWheel={onWheel} />
      <div style={{ position: "absolute", top: 10, right: 10, display: "flex", gap: 6 }}>
        <button onClick={resetView} title="Reset vista" style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(255,255,255,0.9)", border: `1px solid ${T.border}`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Maximize2 size={14} color={T.textMuted} />
        </button>
      </div>
      {!threeLoaded && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "#F8FAFC", borderRadius: 14 }}><RefreshCw size={20} color={T.primary} style={{ animation: "spin 1s linear infinite" }} /></div>}
    </div>
  );
}

/* ================================================================
   PRICING ENGINE
   ================================================================ */
function calcPrice(vol, tech, mat, qual, infill, qty = 1) {
  const td = MATERIALS[tech]; if (!td) return null;
  const m = td.materials[mat], q = td.qualities[qual], inf = td.infills[infill];
  if (!m || !q || !inf) return null;
  const massKg = (vol / 1e6) * m.density * 1000 * (inf.f || 1);
  const matCost = massKg * m.pricePerKg;
  const hours = (vol / (m.speed || 40)) * (q.time || 1);
  const machCost = hours * (tech === "sla" ? 3.5 : 2.0);
  const base = (matCost + machCost + 2.5) * (q.factor || 1);
  const unit = Math.max(base * 2.2, 3.5);
  const disc = qty >= 10 ? 0.85 : qty >= 5 ? 0.9 : qty >= 3 ? 0.95 : 1;
  return {
    unit: +(unit * disc).toFixed(2), total: +(unit * disc * qty).toFixed(2),
    mass: +(massKg * 1000).toFixed(1), hours: +hours.toFixed(1),
    timeStr: `${Math.floor(hours)}h ${Math.round((hours % 1) * 60)}m`,
    matCost: +matCost.toFixed(2), machCost: +machCost.toFixed(2),
    disc: qty >= 3 ? Math.round((1 - disc) * 100) : 0,
  };
}

/* ================================================================
   MOCK DATA (Farm)
   ================================================================ */
const PRINTERS_INIT = [
  { id: "p1", name: "Bambu X1C #1", type: "fdm", status: "printing", progress: 67, job: "ORD-0042", eta: "1h 23m" },
  { id: "p2", name: "Bambu X1C #2", type: "fdm", status: "idle", progress: 0, job: null, eta: null },
  { id: "p3", name: "Prusa MK4", type: "fdm", status: "printing", progress: 34, job: "ORD-0044", eta: "3h 10m" },
  { id: "p4", name: "Elegoo Saturn 3", type: "sla", status: "curing", progress: 100, job: "ORD-0041", eta: "20m" },
  { id: "p5", name: "Elegoo Mars 4", type: "sla", status: "idle", progress: 0, job: null, eta: null },
];
const ORDERS_INIT = [
  { id: "ORD-0041", client: "Ana Silva", email: "ana@email.com", file: "bracket_v3.stl", tech: "sla", material: "standard", status: "curing", printer: "p4", volume: 12.4, price: 18.90, date: "2026-03-25", priority: "high" },
  { id: "ORD-0042", client: "João Costa", email: "joao@email.com", file: "gear_holder.stl", tech: "fdm", material: "petg", status: "printing", printer: "p1", volume: 45.2, price: 32.50, date: "2026-03-25", priority: "normal" },
  { id: "ORD-0043", client: "Maria Santos", email: "maria@email.com", file: "phone_case.3mf", tech: "fdm", material: "tpu", status: "queue", printer: null, volume: 18.7, price: 15.40, date: "2026-03-26", priority: "normal" },
  { id: "ORD-0044", client: "Pedro Nunes", email: "pedro@email.com", file: "miniature.stl", tech: "fdm", material: "pla", status: "printing", printer: "p3", volume: 28.1, price: 22.00, date: "2026-03-26", priority: "normal" },
  { id: "ORD-0045", client: "Sofia Lima", email: "sofia@email.com", file: "ring_model.stl", tech: "sla", material: "castable", status: "pending", printer: null, volume: 1.8, price: 12.80, date: "2026-03-26", priority: "high" },
];
const STATUS_MAP = {
  pending: { label: "Pendente", color: "#F59E0B", bg: "#FEF3C7" },
  queue: { label: "Em Fila", color: "#3B82F6", bg: "#DBEAFE" },
  printing: { label: "A Imprimir", color: "#10B981", bg: "#D1FAE5" },
  curing: { label: "Em Cura", color: "#8B5CF6", bg: "#EDE9FE" },
  postprocess: { label: "Pós-Processo", color: "#14B8A6", bg: "#CCFBF1" },
  quality: { label: "Q.A.", color: "#6366F1", bg: "#E0E7FF" },
  shipping: { label: "Envio", color: "#F97316", bg: "#FFEDD5" },
  delivered: { label: "Entregue", color: "#10B981", bg: "#D1FAE5" },
  cancelled: { label: "Cancelado", color: "#EF4444", bg: "#FEE2E2" },
};

/* ================================================================
   BASE COMPONENTS
   ================================================================ */
const Badge = ({ children, color, bg, size = "sm" }) => (
  <span style={{ background: bg || `${color}20`, color, padding: size === "sm" ? "3px 12px" : "5px 16px", borderRadius: 20, fontSize: size === "sm" ? 12 : 13, fontWeight: 600, whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", gap: 4 }}>{children}</span>
);

const Card = ({ children, style, onClick, hover, ...p }) => {
  const [h, setH] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{ background: T.card, borderRadius: T.radius, border: `1px solid ${T.border}`, boxShadow: h && hover ? T.shadowLg : T.shadow, transform: h && hover ? "translateY(-3px)" : "none", transition: "all 0.25s ease", cursor: onClick ? "pointer" : "default", ...style }} {...p}>
      {children}
    </div>
  );
};

const Btn = ({ children, v = "primary", sz = "md", style, disabled, ...p }) => {
  const [h, setH] = useState(false);
  const variants = {
    primary: { bg: T.dark, c: "#fff", hb: "#1E1E3A" },
    accent: { bg: T.primary, c: "#fff", hb: T.primaryDark },
    secondary: { bg: "#F1F5F9", c: T.text, hb: "#E2E8F0" },
    ghost: { bg: "transparent", c: T.textMuted, hb: "#F1F5F9" },
    success: { bg: "#D1FAE5", c: "#065F46", hb: "#A7F3D0" },
    danger: { bg: "#FEE2E2", c: "#991B1B", hb: "#FECACA" },
    white: { bg: "#fff", c: T.text, hb: "#F8FAFC" },
  };
  const s = variants[v] || variants.primary;
  const sizes = { sm: "7px 16px", md: "11px 24px", lg: "15px 32px" };
  return (
    <button onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)} disabled={disabled}
      style={{ background: disabled ? "#E5E7EB" : h ? s.hb : s.bg, color: disabled ? "#9CA3AF" : s.c, border: v === "white" ? "1px solid #E5E7EB" : "none", borderRadius: 12, padding: sizes[sz], fontSize: sz === "sm" ? 13 : 14, fontWeight: 600, cursor: disabled ? "not-allowed" : "pointer", transition: "all 0.2s", display: "inline-flex", alignItems: "center", gap: 8, ...style }} {...p}>
      {children}
    </button>
  );
};

const Progress = ({ val, color = T.primary, h = 6 }) => (
  <div style={{ background: "#F1F5F9", borderRadius: h, height: h, overflow: "hidden" }}>
    <div style={{ width: `${Math.min(val, 100)}%`, height: "100%", background: color, borderRadius: h, transition: "width 0.5s ease" }} />
  </div>
);

const Stat = ({ label, value, sub, icon: Icon, color, trend }) => (
  <Card style={{ padding: 20, flex: 1, minWidth: 160 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <div>
        <div style={{ fontSize: 13, color: T.textMuted, marginBottom: 4 }}>{label}</div>
        <div style={{ fontSize: 26, fontWeight: 800, color: T.text }}>{value}</div>
        {sub && <div style={{ fontSize: 12, color: trend === "up" ? T.success : T.textMuted, marginTop: 4 }}>{trend === "up" ? "↑ " : ""}{sub}</div>}
      </div>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}15`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon size={22} color={color} />
      </div>
    </div>
  </Card>
);

const Section = ({ children, bg, style }) => (
  <section style={{ padding: "80px 24px", background: bg || "transparent", ...style }}>
    <div style={{ maxWidth: 1100, margin: "0 auto" }}>{children}</div>
  </section>
);

const SectionTitle = ({ badge, title, sub }) => (
  <div style={{ textAlign: "center", marginBottom: 48 }}>
    {badge && <div style={{ display: "inline-block", padding: "4px 16px", borderRadius: 20, background: `${T.primary}12`, color: T.primary, fontSize: 13, fontWeight: 700, marginBottom: 12, letterSpacing: 0.5 }}>{badge}</div>}
    <h2 style={{ fontSize: 34, fontWeight: 800, color: T.text, margin: "0 0 12px", lineHeight: 1.2 }}>{title}</h2>
    {sub && <p style={{ color: T.textMuted, fontSize: 16, maxWidth: 600, margin: "0 auto", lineHeight: 1.6 }}>{sub}</p>}
  </div>
);

/* ================================================================
   STL PARSER
   ================================================================ */
function parseSTL(buf) {
  try {
    const dv = new DataView(buf), nt = dv.getUint32(80, true);
    let vol = 0, mnX = Infinity, mnY = Infinity, mnZ = Infinity, mxX = -Infinity, mxY = -Infinity, mxZ = -Infinity;
    for (let i = 0; i < nt; i++) {
      const o = 84 + i * 50;
      const vs = [];
      for (let v = 0; v < 3; v++) {
        const vo = o + 12 + v * 12;
        const x = dv.getFloat32(vo, true), y = dv.getFloat32(vo + 4, true), z = dv.getFloat32(vo + 8, true);
        vs.push([x, y, z]);
        mnX = Math.min(mnX, x); mnY = Math.min(mnY, y); mnZ = Math.min(mnZ, z);
        mxX = Math.max(mxX, x); mxY = Math.max(mxY, y); mxZ = Math.max(mxZ, z);
      }
      vol += (vs[0][0] * (vs[1][1] * vs[2][2] - vs[2][1] * vs[1][2]) - vs[1][0] * (vs[0][1] * vs[2][2] - vs[2][1] * vs[0][2]) + vs[2][0] * (vs[0][1] * vs[1][2] - vs[1][1] * vs[0][2])) / 6;
    }
    return { vol: +(Math.abs(vol) / 1000).toFixed(2), tri: nt, dim: { x: +((mxX - mnX) / 10).toFixed(1), y: +((mxY - mnY) / 10).toFixed(1), z: +((mxZ - mnZ) / 10).toFixed(1) } };
  } catch { return null; }
}

/* ================================================================
   PAGE: LANDING / HOME
   ================================================================ */
function LandingPage({ onNavigate }) {
  const [hoveredService, setHoveredService] = useState(null);

  const services = [
    { icon: Box, title: "Prototipagem Rápida", desc: "Do conceito ao protótipo funcional em 24-48h. Iterações rápidas para validar os seus designs antes da produção.", color: "#3B82F6" },
    { icon: Cpu, title: "Peças Funcionais", desc: "Peças de uso final com materiais de engenharia — PETG, ABS, Nylon — para aplicações mecânicas reais.", color: "#10B981" },
    { icon: Droplets, title: "Alta Definição SLA", desc: "Detalhes com resolução até 25μm. Perfeito para joalharia, miniaturas, componentes dentários e mais.", color: "#8B5CF6" },
    { icon: Layers, title: "Produção em Série", desc: "De 1 a 1000+ unidades com descontos progressivos. Consistência garantida em cada peça.", color: "#F59E0B" },
    { icon: Wrench, title: "Pós-Processamento", desc: "Lixamento, pintura, acetone smoothing, tratamento UV — acabamento profissional incluído.", color: "#EC4899" },
    { icon: Lightbulb, title: "Consultoria 3D", desc: "A nossa equipa ajuda a otimizar o seu design para impressão. Design for Manufacturing incluído.", color: "#14B8A6" },
  ];

  const process = [
    { step: "01", title: "Upload do Modelo", desc: "Faça upload do seu ficheiro STL, 3MF ou OBJ. O nosso sistema analisa automaticamente o volume, dimensões e complexidade.", icon: Upload },
    { step: "02", title: "Configure & Orçamento", desc: "Escolha tecnologia, material, qualidade e quantidade. Receba o preço instantaneamente com total transparência.", icon: Settings },
    { step: "03", title: "Produção", desc: "A sua peça entra na nossa farm de impressoras. Acompanhe o estado em tempo real, desde a fila até à impressão.", icon: Printer },
    { step: "04", title: "Entrega", desc: "Controlo de qualidade rigoroso, embalagem cuidada e envio rápido. Standard (3-5 dias) ou Expresso (24-48h).", icon: Truck },
  ];

  const stats = [
    { value: "5.000+", label: "Peças Impressas" },
    { value: "98.7%", label: "Taxa de Satisfação" },
    { value: "24h", label: "Tempo Médio" },
    { value: "12+", label: "Materiais" },
  ];

  const testimonials = [
    { name: "Ricardo Fernandes", role: "Eng. Mecânico, AutoTech", text: "A qualidade das peças em PETG superou as expectativas. O tracking em tempo real é fantástico.", rating: 5 },
    { name: "Carolina Alves", role: "Designer Industrial", text: "Uso para todos os meus protótipos. O orçamento automático poupa-me imenso tempo. Recomendo.", rating: 5 },
    { name: "Dr. Miguel Torres", role: "Clínica Dentária Lisboa", text: "As guias cirúrgicas em resina dental são precisas e a entrega é sempre dentro do prazo.", rating: 5 },
  ];

  const faqs = [
    { q: "Que ficheiros aceitam?", a: "Aceitamos STL, 3MF e OBJ até 100MB. Se tiver outro formato (STEP, IGES, Fusion), contacte-nos que convertemos gratuitamente." },
    { q: "Qual o prazo de entrega?", a: "Standard: 3-5 dias úteis. Expresso: 24-48h. Peças complexas ou grandes quantidades podem necessitar de mais tempo — o sistema estima o prazo ao encomendar." },
    { q: "A impressão 3D é resistente?", a: "Depende do material. PLA é ideal para protótipos, PETG e ABS para peças funcionais, Nylon para alta resistência mecânica. Na SLA, a resina Tough simula propriedades do ABS injetado." },
    { q: "Fazem descontos por quantidade?", a: "Sim! 3+ unidades: -5%, 5+ unidades: -10%, 10+ unidades: -15%. Para encomendas superiores a 100 unidades contacte-nos para preço especial." },
    { q: "Posso escolher a cor?", a: "Sim, na tecnologia FDM temos 10 cores standard disponíveis. Na SLA o acabamento é tipicamente cinza/transparente, mas oferecemos pintura como serviço extra." },
    { q: "E se a minha peça tiver problemas?", a: "Cada peça passa pelo nosso controlo de qualidade. Se não estiver conforme, reimprimimos sem custo adicional. Garantia de satisfação." },
  ];
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div>
      {/* ─── HERO ─── */}
      <section style={{ background: `linear-gradient(135deg, ${T.dark} 0%, #1E1B4B 50%, #312E81 100%)`, padding: "100px 24px 80px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "radial-gradient(circle at 70% 30%, rgba(108,99,255,0.15) 0%, transparent 50%), radial-gradient(circle at 20% 80%, rgba(139,92,246,0.1) 0%, transparent 40%)" }} />
        <div style={{ maxWidth: 1100, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }}>
            <div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 24, background: "rgba(108,99,255,0.15)", border: "1px solid rgba(108,99,255,0.3)", marginBottom: 24 }}>
                <div style={{ width: 6, height: 6, borderRadius: 3, background: "#10B981" }} />
                <span style={{ color: "#A5B4FC", fontSize: 13, fontWeight: 600 }}>Farm Operacional — Pronta para a sua encomenda</span>
              </div>
              <h1 style={{ fontSize: 52, fontWeight: 900, color: "#fff", lineHeight: 1.1, margin: "0 0 20px", letterSpacing: -1 }}>
                Dê vida às suas<br />
                <span style={{ background: "linear-gradient(135deg, #818CF8, #A78BFA, #C084FC)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>ideias em 3D</span>
              </h1>
              <p style={{ fontSize: 18, color: "#94A3B8", lineHeight: 1.7, margin: "0 0 36px", maxWidth: 480 }}>
                Serviço profissional de impressão 3D com orçamento automático instantâneo.
                FDM e SLA, 12+ materiais, do protótipo à produção em série.
              </p>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <Btn v="accent" sz="lg" onClick={() => onNavigate("order")} style={{ fontSize: 16, padding: "16px 36px" }}>
                  <Upload size={20} /> Pedir Orçamento Grátis
                </Btn>
                <Btn v="ghost" sz="lg" style={{ color: "#94A3B8", border: "1px solid #334155", fontSize: 16, padding: "16px 36px" }} onClick={() => onNavigate("tracking")}>
                  <Search size={20} /> Acompanhar Encomenda
                </Btn>
              </div>
            </div>
            {/* Hero visual — 3D grid animation */}
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div style={{ width: 400, height: 400, position: "relative" }}>
                <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle, rgba(108,99,255,0.2) 0%, transparent 70%)", borderRadius: "50%" }} />
                <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, opacity: 0.8 }}>
                  {[...Array(9)].map((_, i) => (
                    <div key={i} style={{
                      width: 80, height: 80, borderRadius: 16, border: "1px solid rgba(108,99,255,0.3)",
                      background: i === 4 ? "rgba(108,99,255,0.2)" : "rgba(255,255,255,0.03)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      backdropFilter: "blur(10px)",
                    }}>
                      {[Box, Layers, Cpu, Zap, Printer, Wrench, Shield, Star, Rocket][i] && (() => {
                        const Icon = [Box, Layers, Cpu, Zap, Printer, Wrench, Shield, Star, Rocket][i];
                        return <Icon size={28} color={i === 4 ? "#A78BFA" : "#475569"} />;
                      })()}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Stats bar */}
          <div style={{ display: "flex", gap: 1, marginTop: 60, background: "rgba(255,255,255,0.05)", borderRadius: 20, overflow: "hidden", border: "1px solid rgba(255,255,255,0.08)" }}>
            {stats.map((s, i) => (
              <div key={i} style={{ flex: 1, padding: "28px 24px", textAlign: "center", borderLeft: i > 0 ? "1px solid rgba(255,255,255,0.08)" : "none" }}>
                <div style={{ fontSize: 32, fontWeight: 800, color: "#fff", marginBottom: 4 }}>{s.value}</div>
                <div style={{ fontSize: 13, color: "#64748B", fontWeight: 500 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SERVIÇOS ─── */}
      <Section bg={T.bg}>
        <SectionTitle badge="SERVIÇOS" title="Tudo o que precisa num só lugar" sub="Da ideia à peça final, cobrimos todas as necessidades de impressão 3D com qualidade profissional." />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
          {services.map((s, i) => (
            <Card key={i} hover style={{ padding: 28 }} onMouseEnter={() => setHoveredService(i)} onMouseLeave={() => setHoveredService(null)}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: `${s.color}12`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16, transition: "all 0.3s", transform: hoveredService === i ? "scale(1.1)" : "none" }}>
                <s.icon size={26} color={s.color} />
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: T.text, margin: "0 0 8px" }}>{s.title}</h3>
              <p style={{ fontSize: 14, color: T.textMuted, lineHeight: 1.6, margin: 0 }}>{s.desc}</p>
            </Card>
          ))}
        </div>
      </Section>

      {/* ─── TECNOLOGIAS ─── */}
      <Section>
        <SectionTitle badge="TECNOLOGIAS" title="FDM e SLA ao seu dispor" sub="Duas tecnologias complementares que cobrem qualquer necessidade, desde peças mecânicas até miniaturas de alta definição." />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          {Object.entries(MATERIALS).map(([key, tech]) => (
            <Card key={key} style={{ padding: 32, border: `2px solid ${key === "fdm" ? "#3B82F620" : "#8B5CF620"}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                <span style={{ fontSize: 36 }}>{tech.icon}</span>
                <div>
                  <h3 style={{ fontSize: 22, fontWeight: 800, margin: 0, color: T.text }}>{tech.label}</h3>
                  <p style={{ margin: "4px 0 0", fontSize: 14, color: T.textMuted }}>{key === "fdm" ? "Filamento fundido camada a camada — versátil e económico" : "Fotopolimerização por UV — máximo detalhe e acabamento"}</p>
                </div>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
                {key === "fdm"
                  ? ["Protótipos", "Peças mecânicas", "Caixas/Enclosures", "Ferramentas", "Produção série"].map(t => <Badge key={t} color="#3B82F6">{t}</Badge>)
                  : ["Joalharia", "Miniaturas", "Dental", "Ótica", "Moldes"].map(t => <Badge key={t} color="#8B5CF6">{t}</Badge>)
                }
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: T.text, marginBottom: 10 }}>Materiais disponíveis:</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {Object.values(tech.materials).map(m => (
                  <div key={m.name} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 10, background: "#F8FAFC" }}>
                    <div style={{ width: 10, height: 10, borderRadius: 5, background: m.color, flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: T.text }}>{m.name}</div>
                      <div style={{ fontSize: 11, color: T.textMuted }}>{m.desc.split(",")[0]}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 16, padding: "12px 16px", borderRadius: 12, background: key === "fdm" ? "#EFF6FF" : "#F5F3FF" }}>
                <div style={{ fontSize: 13, color: T.textMuted }}>
                  {key === "fdm" ? "Resolução: 0.08mm a 0.3mm · Volume máx: 400×400×400mm" : "Resolução: 25μm a 50μm · Volume máx: 218×123×250mm"}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Section>

      {/* ─── COMO FUNCIONA ─── */}
      <Section bg={T.bg}>
        <SectionTitle badge="COMO FUNCIONA" title="4 passos simples" sub="Do ficheiro 3D à peça na sua mão. Sem complicações, sem surpresas." />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20 }}>
          {process.map((p, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div style={{ width: 72, height: 72, borderRadius: 20, background: T.primary, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", position: "relative" }}>
                <p.icon size={30} color="#fff" />
                <div style={{ position: "absolute", top: -8, right: -8, width: 28, height: 28, borderRadius: 14, background: T.dark, color: "#fff", fontSize: 12, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{p.step}</div>
              </div>
              <h3 style={{ fontSize: 17, fontWeight: 700, margin: "0 0 8px", color: T.text }}>{p.title}</h3>
              <p style={{ fontSize: 14, color: T.textMuted, lineHeight: 1.6, margin: 0 }}>{p.desc}</p>
            </div>
          ))}
        </div>
        <div style={{ textAlign: "center", marginTop: 40 }}>
          <Btn v="accent" sz="lg" onClick={() => onNavigate("order")}>
            Começar Agora <ArrowRight size={18} />
          </Btn>
        </div>
      </Section>

      {/* ─── PORQUÊ NÓS ─── */}
      <Section>
        <SectionTitle badge="VANTAGENS" title="Porquê escolher-nos?" />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {[
            { icon: Zap, title: "Orçamento Instantâneo", desc: "Sem esperas. Faça upload e receba o preço em segundos com total transparência nos custos." },
            { icon: Shield, title: "Garantia de Qualidade", desc: "Cada peça é inspecionada. Se não cumprir os standards, reimprimimos sem custo." },
            { icon: Clock, title: "Entrega Rápida", desc: "Standard 3-5 dias, Expresso 24-48h. Tracking em tempo real do estado da sua encomenda." },
            { icon: DollarSign, title: "Preços Competitivos", desc: "Descontos automáticos por quantidade. Sem custos escondidos — o que vê é o que paga." },
            { icon: Award, title: "12+ Materiais", desc: "FDM e SLA com os melhores materiais do mercado. Do PLA ao Nylon, da resina standard à dental." },
            { icon: MessageCircle, title: "Suporte Dedicado", desc: "Equipa técnica disponível para ajudar com design, escolha de material ou qualquer dúvida." },
          ].map((b, i) => (
            <div key={i} style={{ display: "flex", gap: 14, padding: 20, borderRadius: 14, background: "#F8FAFC" }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: `${T.primary}10`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <b.icon size={22} color={T.primary} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: T.text, marginBottom: 4 }}>{b.title}</div>
                <div style={{ fontSize: 13, color: T.textMuted, lineHeight: 1.5 }}>{b.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ─── TESTEMUNHOS ─── */}
      <Section bg={T.bg}>
        <SectionTitle badge="TESTEMUNHOS" title="O que dizem os nossos clientes" />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
          {testimonials.map((t, i) => (
            <Card key={i} style={{ padding: 28 }}>
              <div style={{ display: "flex", gap: 2, marginBottom: 14 }}>
                {[...Array(t.rating)].map((_, j) => <Star key={j} size={16} fill="#FBBF24" color="#FBBF24" />)}
              </div>
              <p style={{ fontSize: 15, color: T.text, lineHeight: 1.7, margin: "0 0 20px", fontStyle: "italic" }}>"{t.text}"</p>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 40, height: 40, borderRadius: 20, background: `${T.primary}15`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: T.primary, fontSize: 16 }}>{t.name[0]}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: T.text }}>{t.name}</div>
                  <div style={{ fontSize: 12, color: T.textMuted }}>{t.role}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Section>

      {/* ─── FAQ ─── */}
      <Section>
        <SectionTitle badge="FAQ" title="Perguntas Frequentes" sub="Tudo o que precisa de saber sobre o nosso serviço." />
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          {faqs.map((f, i) => (
            <div key={i} onClick={() => setOpenFaq(openFaq === i ? null : i)}
              style={{ borderBottom: `1px solid ${T.border}`, cursor: "pointer", padding: "18px 0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ fontWeight: 600, fontSize: 15, color: T.text }}>{f.q}</div>
                {openFaq === i ? <ChevronUp size={18} color={T.textMuted} /> : <ChevronDown size={18} color={T.textMuted} />}
              </div>
              {openFaq === i && <p style={{ fontSize: 14, color: T.textMuted, lineHeight: 1.7, margin: "12px 0 0" }}>{f.a}</p>}
            </div>
          ))}
        </div>
      </Section>

      {/* ─── CTA ─── */}
      <section style={{ background: `linear-gradient(135deg, ${T.dark}, #1E1B4B)`, padding: "80px 24px", textAlign: "center" }}>
        <h2 style={{ fontSize: 36, fontWeight: 800, color: "#fff", margin: "0 0 12px" }}>Pronto para imprimir?</h2>
        <p style={{ color: "#94A3B8", fontSize: 17, marginBottom: 32 }}>Faça upload do seu ficheiro e receba o orçamento em segundos.</p>
        <Btn v="accent" sz="lg" onClick={() => onNavigate("order")} style={{ fontSize: 16, padding: "16px 40px" }}>
          <Upload size={20} /> Começar Agora — É Grátis
        </Btn>
      </section>

      {/* ─── FOOTER ─── */}
      <footer style={{ background: T.dark, padding: "48px 24px 24px", color: "#94A3B8" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 40, marginBottom: 40 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: T.primary, display: "flex", alignItems: "center", justifyContent: "center" }}><Layers size={20} color="#fff" /></div>
              <span style={{ fontWeight: 800, fontSize: 18, color: "#fff" }}>Print3D Farm</span>
            </div>
            <p style={{ fontSize: 14, lineHeight: 1.6, margin: 0 }}>Serviço profissional de impressão 3D em Portugal. FDM e SLA com orçamento automático e entrega rápida.</p>
          </div>
          <div>
            <div style={{ fontWeight: 700, color: "#fff", fontSize: 14, marginBottom: 12 }}>Serviços</div>
            {["Prototipagem", "Produção Série", "SLA Alta Definição", "Pós-Processamento"].map(s => <div key={s} style={{ fontSize: 13, marginBottom: 8, cursor: "pointer" }}>{s}</div>)}
          </div>
          <div>
            <div style={{ fontWeight: 700, color: "#fff", fontSize: 14, marginBottom: 12 }}>Suporte</div>
            {["FAQ", "Guia de Materiais", "Design Guidelines", "Contacto"].map(s => <div key={s} style={{ fontSize: 13, marginBottom: 8, cursor: "pointer" }}>{s}</div>)}
          </div>
          <div>
            <div style={{ fontWeight: 700, color: "#fff", fontSize: 14, marginBottom: 12 }}>Contacto</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, marginBottom: 8 }}><Mail size={14} /> info@print3dfarm.pt</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, marginBottom: 8 }}><Phone size={14} /> +351 912 345 678</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}><MapPin size={14} /> Lisboa, Portugal</div>
          </div>
        </div>
        <div style={{ borderTop: "1px solid #1E293B", paddingTop: 20, textAlign: "center", fontSize: 13 }}>
          © 2026 Print3D Farm. Todos os direitos reservados.
        </div>
      </footer>
    </div>
  );
}

/* ================================================================
   PAGE: ORDER (Upload → Configure → Checkout)
   ================================================================ */
function OrderPage() {
  const [file, setFile] = useState(null);
  const [fd, setFd] = useState(null);
  const [dragging, setDrag] = useState(false);
  const [tech, setTech] = useState("fdm");
  const [mat, setMat] = useState("pla");
  const [qual, setQual] = useState("standard");
  const [inf, setInf] = useState(20);
  const [color, setColor] = useState(COLORS_FDM_ALL[0]);
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState("");
  const [finish, setFinish] = useState("none");
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [stlBuf, setStlBuf] = useState(null);
  const ref = useRef();

  const prRaw = fd ? calcPrice(fd.vol, tech, mat, qual, inf, qty) : null;
  const finishMult = FINISHES[tech]?.[finish]?.mult || 1.0;
  const pr = prRaw ? { ...prRaw, unit: +(prRaw.unit * finishMult).toFixed(2), total: +(prRaw.total * finishMult).toFixed(2) } : null;
  const dfmWarnings = analyzeDFM(fd, tech);

  useEffect(() => {
    if (tech === "fdm") { setMat("pla"); setQual("standard"); setInf(20); setColor(COLORS_FDM_ALL[0]); }
    else { setMat("standard"); setQual("standard"); setInf("standard"); setColor(COLORS_SLA[0]); }
  }, [tech]);

  useEffect(() => {
    if (tech === "fdm" && MATERIALS_BASIC_COLORS.includes(mat)) {
      if (!COLORS_FDM_BASIC.find(c => c.n === color.n)) setColor(COLORS_FDM_BASIC[0]);
    }
  }, [mat, tech, color.n]);

  const onFile = useCallback(f => {
    if (!f) return;
    const ext = f.name.split(".").pop().toLowerCase();
    if (!["stl", "3mf", "obj"].includes(ext)) return;
    setFile(f); setLoading(true);
    const r = new FileReader();
    r.onload = e => {
      const buf = e.target.result;
      setStlBuf(buf);
      const d = parseSTL(buf);
      setFd(d && d.vol > 0 ? d : { vol: +(f.size / 1024 / 1024 * 35 + 8).toFixed(2), tri: Math.round(f.size / 130), dim: { x: +(30 + Math.random() * 50).toFixed(1), y: +(25 + Math.random() * 40).toFixed(1), z: +(15 + Math.random() * 35).toFixed(1) } });
      setTimeout(() => { setLoading(false); setStep(2); }, 600);
    };
    r.readAsArrayBuffer(f);
  }, []);

  const td = MATERIALS[tech];

  /* Step 1 – Upload */
  if (step === 1) return (
    <div style={{ maxWidth: 660, margin: "0 auto", padding: "50px 20px" }}>
      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <Badge color={T.primary} size="md">PASSO 1 DE 3</Badge>
        <h2 style={{ fontSize: 30, fontWeight: 800, margin: "16px 0 8px", color: T.text }}>Faça upload do seu modelo 3D</h2>
        <p style={{ color: T.textMuted, fontSize: 15 }}>Suportamos STL, 3MF e OBJ até 100MB</p>
      </div>
      <div onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={e => { e.preventDefault(); setDrag(false); onFile(e.dataTransfer.files[0]); }}
        onClick={() => ref.current?.click()}
        style={{ border: `2px dashed ${dragging ? T.primary : "#D1D5DB"}`, borderRadius: 24, padding: 70, textAlign: "center", cursor: "pointer", background: dragging ? `${T.primary}08` : "#FAFBFC", transition: "all 0.3s" }}>
        <input ref={ref} type="file" accept=".stl,.3mf,.obj" style={{ display: "none" }} onChange={e => onFile(e.target.files[0])} />
        <div style={{ width: 72, height: 72, borderRadius: 20, background: `${T.primary}12`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
          <Upload size={32} color={T.primary} />
        </div>
        <div style={{ fontSize: 18, fontWeight: 700, color: T.text }}>Arraste o ficheiro aqui</div>
        <div style={{ fontSize: 14, color: T.textMuted, margin: "8px 0 20px" }}>ou clique para selecionar</div>
        <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
          <Badge color={T.primary}>.STL</Badge><Badge color={T.primary}>.3MF</Badge><Badge color={T.primary}>.OBJ</Badge>
        </div>
      </div>
      {loading && (
        <div style={{ textAlign: "center", marginTop: 24 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 20px", background: `${T.primary}08`, borderRadius: 12 }}>
            <RefreshCw size={16} color={T.primary} style={{ animation: "spin 1s linear infinite" }} />
            <span style={{ color: T.primary, fontWeight: 600, fontSize: 14 }}>A analisar modelo...</span>
          </div>
        </div>
      )}
    </div>
  );

  /* Step 2 – Configure */
  if (step === 2) return (
    <div style={{ maxWidth: 1020, margin: "0 auto", padding: "30px 20px" }}>
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <Badge color={T.primary} size="md">PASSO 2 DE 3</Badge>
        <h2 style={{ fontSize: 26, fontWeight: 800, margin: "14px 0 0", color: T.text }}>Configure a sua impressão</h2>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 24, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* File info */}
          <Card style={{ padding: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 50, height: 50, borderRadius: 14, background: `${T.primary}10`, display: "flex", alignItems: "center", justifyContent: "center" }}><Box size={24} color={T.primary} /></div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 15, color: T.text }}>{file?.name}</div>
                <div style={{ fontSize: 13, color: T.textMuted, marginTop: 2 }}>{fd.dim.x} × {fd.dim.y} × {fd.dim.z} cm · {fd.vol} cm³ · {fd.tri.toLocaleString()} tri</div>
              </div>
              <Btn v="ghost" sz="sm" onClick={() => { setStep(1); setFile(null); setFd(null); setStlBuf(null); }}><RotateCw size={15} /></Btn>
            </div>
          </Card>
          {/* 3D Preview */}
          {stlBuf && (
            <Card style={{ padding: 0, overflow: "hidden" }}>
              <STLViewer stlBuffer={stlBuf} color={color?.h?.startsWith?.("#") ? color.h : "#6C63FF"} height={280} />
              <div style={{ padding: "8px 14px", fontSize: 12, color: T.textMuted, textAlign: "center", background: "#F8FAFC", borderTop: `1px solid ${T.border}` }}>
                <Eye size={12} style={{ marginRight: 4, verticalAlign: "middle" }} /> Arraste para rodar · Scroll para zoom
              </div>
            </Card>
          )}
          {/* DFM Warnings */}
          {dfmWarnings.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {dfmWarnings.map((w, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 12,
                  background: w.level === "error" ? "#FEE2E2" : w.level === "warn" ? "#FEF3C7" : "#DBEAFE",
                  border: `1px solid ${w.level === "error" ? "#FECACA" : w.level === "warn" ? "#FDE68A" : "#BFDBFE"}`,
                }}>
                  <AlertTriangle size={16} color={w.level === "error" ? T.danger : w.level === "warn" ? T.warning : "#3B82F6"} />
                  <span style={{ fontSize: 13, fontWeight: 500, color: w.level === "error" ? "#991B1B" : w.level === "warn" ? "#92400E" : "#1E40AF" }}>{w.msg}</span>
                </div>
              ))}
            </div>
          )}
          {/* Tech */}
          <Card style={{ padding: 18 }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Tecnologia</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {Object.entries(MATERIALS).map(([k, v]) => (
                <div key={k} onClick={() => setTech(k)} style={{ padding: 16, borderRadius: 14, cursor: "pointer", border: `2px solid ${tech === k ? T.primary : T.border}`, background: tech === k ? `${T.primary}06` : "#fff", transition: "all 0.2s" }}>
                  <span style={{ fontSize: 22 }}>{v.icon}</span>
                  <div style={{ fontWeight: 700, fontSize: 15, marginTop: 4 }}>{v.label}</div>
                </div>
              ))}
            </div>
          </Card>
          {/* Material */}
          <Card style={{ padding: 18 }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Material</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              {Object.entries(td.materials).map(([k, m]) => (
                <div key={k} onClick={() => setMat(k)} style={{ padding: 12, borderRadius: 12, cursor: "pointer", border: `2px solid ${mat === k ? m.color : T.border}`, background: mat === k ? `${m.color}08` : "#fff", transition: "all 0.2s" }}>
                  <div style={{ width: 10, height: 10, borderRadius: 5, background: m.color, marginBottom: 4 }} />
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{m.name}</div>
                  <div style={{ fontSize: 11, color: T.textMuted, marginTop: 2 }}>{m.desc.split(",")[0]}</div>
                  {/* price hidden from client */}
                </div>
              ))}
            </div>
          </Card>
          {/* Quality */}
          <Card style={{ padding: 18 }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Qualidade</div>
            <div style={{ display: "flex", gap: 8 }}>
              {Object.entries(td.qualities).map(([k, q]) => (
                <div key={k} onClick={() => setQual(k)} style={{ flex: 1, padding: 14, borderRadius: 12, cursor: "pointer", textAlign: "center", border: `2px solid ${qual === k ? T.primary : T.border}`, background: qual === k ? `${T.primary}06` : "#fff" }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{q.name}</div>
                  <div style={{ fontSize: 11, color: T.textMuted, marginTop: 2 }}>{q.layer}mm</div>
                </div>
              ))}
            </div>
          </Card>
          {/* Infill */}
          <Card style={{ padding: 18 }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>{tech === "sla" ? "Estrutura" : "Infill"}</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {Object.entries(td.infills).map(([k, v]) => (
                <div key={k} onClick={() => setInf(k)} style={{ flex: 1, minWidth: 90, padding: 12, borderRadius: 12, cursor: "pointer", textAlign: "center", border: `2px solid ${String(inf) === String(k) ? T.primary : T.border}`, background: String(inf) === String(k) ? `${T.primary}06` : "#fff" }}>
                  <div style={{ fontWeight: 600, fontSize: 12 }}>{v.name}</div>
                </div>
              ))}
            </div>
          </Card>
          {/* Color */}
          {(() => {
            const colorOptions = tech === "sla" ? COLORS_SLA : MATERIALS_BASIC_COLORS.includes(mat) ? COLORS_FDM_BASIC : COLORS_FDM_ALL;
            return (
              <Card style={{ padding: 18 }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Cor — {color.n}</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {colorOptions.map(c => (
                    <div key={c.n} onClick={() => setColor(c)} title={c.n}
                      style={{ width: 34, height: 34, borderRadius: 10, background: c.h, cursor: "pointer", border: `3px solid ${color.n === c.n ? T.primary : "#E5E7EB"}`, boxShadow: color.n === c.n ? `0 0 0 2px ${T.primary}40` : "none", transition: "all 0.2s" }} />
                  ))}
                </div>
              </Card>
            );
          })()}
          {/* Finishing */}
          <Card style={{ padding: 18 }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
              <Sparkles size={16} color={T.primary} /> Acabamento
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {Object.entries(FINISHES[tech] || {}).filter(([, f]) => !f.only || f.only.includes(mat)).map(([k, f]) => (
                <div key={k} onClick={() => setFinish(k)} style={{
                  padding: 14, borderRadius: 12, cursor: "pointer", transition: "all 0.2s",
                  border: `2px solid ${finish === k ? T.primary : T.border}`,
                  background: finish === k ? `${T.primary}06` : "#fff",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 18 }}>{f.icon}</span>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{f.name}</div>
                  </div>
                  <div style={{ fontSize: 11, color: T.textMuted, marginBottom: 6 }}>{f.desc}</div>
                  {f.mult > 1 && <Badge color={T.warning} style={{ fontSize: 10 }}>+{Math.round((f.mult - 1) * 100)}%</Badge>}
                </div>
              ))}
            </div>
          </Card>
          {/* Qty + Notes */}
          <Card style={{ padding: 18 }}>
            <div style={{ display: "flex", gap: 20 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Quantidade</div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Btn v="secondary" sz="sm" onClick={() => setQty(Math.max(1, qty - 1))}>−</Btn>
                  <span style={{ fontSize: 22, fontWeight: 800, minWidth: 40, textAlign: "center" }}>{qty}</span>
                  <Btn v="secondary" sz="sm" onClick={() => setQty(qty + 1)}>+</Btn>
                </div>
                {pr?.disc > 0 && <Badge color={T.success} style={{ marginTop: 8 }}>-{pr.disc}% quantidade</Badge>}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Notas (opcional)</div>
                <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Ex: sem suportes visíveis, acabamento mate..."
                  style={{ width: "100%", padding: 12, borderRadius: 12, border: `1px solid ${T.border}`, fontSize: 13, resize: "vertical", minHeight: 50, fontFamily: "inherit", boxSizing: "border-box" }} />
              </div>
            </div>
          </Card>
        </div>

        {/* Price Panel */}
        <div style={{ position: "sticky", top: 80 }}>
          <Card style={{ padding: 24, border: `2px solid ${T.primary}20` }}>
            <div style={{ fontWeight: 800, fontSize: 17, marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
              <DollarSign size={18} color={T.primary} /> Orçamento Instantâneo
            </div>
            {pr ? (<>
              <div style={{ background: `${T.primary}08`, borderRadius: 14, padding: 24, textAlign: "center", marginBottom: 18 }}>
                <div style={{ fontSize: 12, color: T.primary, fontWeight: 700, marginBottom: 4 }}>PREÇO {qty > 1 ? `(${qty} unidades)` : ""}</div>
                <div style={{ fontSize: 38, fontWeight: 900, color: T.text }}>€{pr.total}</div>
                {qty > 1 && <div style={{ fontSize: 14, color: T.textMuted, marginTop: 4 }}>€{pr.unit} / unidade</div>}
                {finishMult > 1 && <div style={{ fontSize: 12, color: T.warning, marginTop: 4 }}>Inclui acabamento (+{Math.round((finishMult - 1) * 100)}%)</div>}
                <div style={{ fontSize: 12, color: T.textMuted, marginTop: 4 }}>IVA não incluído</div>
              </div>
              {pr.disc > 0 && (
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", borderRadius: 10, background: "#D1FAE520", marginBottom: 14 }}>
                  <CheckCircle2 size={16} color={T.success} />
                  <span style={{ fontSize: 13, color: T.success, fontWeight: 600 }}>Desconto de {pr.disc}% aplicado</span>
                </div>
              )}
              {/* Specs */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 14 }}>
                <div style={{ padding: "10px 12px", borderRadius: 10, background: "#F8FAFC", textAlign: "center" }}>
                  <Scale size={14} color={T.textMuted} style={{ marginBottom: 2 }} />
                  <div style={{ fontSize: 15, fontWeight: 700, color: T.text }}>{prRaw?.mass || 0}g</div>
                  <div style={{ fontSize: 11, color: T.textMuted }}>Peso est.</div>
                </div>
                <div style={{ padding: "10px 12px", borderRadius: 10, background: "#F8FAFC", textAlign: "center" }}>
                  <Timer size={14} color={T.textMuted} style={{ marginBottom: 2 }} />
                  <div style={{ fontSize: 15, fontWeight: 700, color: T.text }}>{prRaw?.timeStr || "—"}</div>
                  <div style={{ fontSize: 11, color: T.textMuted }}>Tempo impr.</div>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 18, fontSize: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 12, background: "#F8FAFC" }}>
                  <Truck size={16} color={T.primary} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13, color: T.text }}>Entrega estimada</div>
                    <div style={{ fontSize: 12, color: T.textMuted }}>Standard: 3-5 dias · Expresso: 24-48h</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 12, background: "#F8FAFC" }}>
                  <Shield size={16} color={T.success} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13, color: T.text }}>Garantia de qualidade</div>
                    <div style={{ fontSize: 12, color: T.textMuted }}>Reimpressão gratuita se não conforme</div>
                  </div>
                </div>
              </div>
              <Btn v="accent" sz="lg" style={{ width: "100%", justifyContent: "center" }} onClick={() => setStep(3)}>
                <ShoppingCart size={18} /> Encomendar Agora
              </Btn>
            </>) : <div style={{ textAlign: "center", padding: 20, color: T.textMuted }}>Configure para ver o preço</div>}
          </Card>
        </div>
      </div>
    </div>
  );

  /* Step 3 – Checkout */
  if (step === 3) return <CheckoutPage pr={pr} file={file} orderDetails={{ file: file?.name, tech, material: mat, quality: qual, finish, qty }} onBack={() => setStep(2)} onReset={() => { setStep(1); setFile(null); setFd(null); setStlBuf(null); setQty(1); }} />;
}

const T_BORDER = "#E5E7EB";
function CheckoutInput({ label, val, set, ph, type = "text", style: s }) {
  return (
    <div style={{ marginBottom: 12, ...s }}>
      <label style={{ fontSize: 13, fontWeight: 600, color: "#555", display: "block", marginBottom: 6 }}>{label}</label>
      <input type={type} value={val} onChange={e => set(e.target.value)} placeholder={ph}
        style={{ width: "100%", padding: "12px 16px", borderRadius: 12, border: `1px solid ${T_BORDER}`, fontSize: 14, fontFamily: "inherit", boxSizing: "border-box", outline: "none" }} />
    </div>
  );
}

function CheckoutPage({ pr, file, orderDetails, onBack, onReset }) {
  const [name, setName] = useState(""); const [email, setEmail] = useState("");
  const [phone, setPhone] = useState(""); const [addr, setAddr] = useState("");
  const [nif, setNif] = useState("");
  const [del, setDel] = useState("standard");
  const [payMethod, setPayMethod] = useState("card");
  const [mbwayPhone, setMbwayPhone] = useState("");
  const [done, setDone] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [payError, setPayError] = useState(null);
  const [orderId, setOrderId] = useState("");
  const [mbRef, setMbRef] = useState(null);
  const [stripeReady, setStripeReady] = useState(false);
  const [stripeInstance, setStripeInstance] = useState(null);
  const [cardElement, setCardElement] = useState(null);
  const cardMountRef = useRef(null);

  const totalPrice = (pr?.total || 0) + (del === "express" ? 8 : 3.5);

  // Load Stripe.js
  useEffect(() => {
    const key = typeof window !== "undefined" ? process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY : null;
    if (!key) return;
    import("@stripe/stripe-js").then(({ loadStripe }) => {
      loadStripe(key).then(s => { if (s) { setStripeInstance(s); setStripeReady(true); } });
    });
  }, []);

  // Mount Stripe Card Element
  useEffect(() => {
    if (!stripeReady || !stripeInstance || payMethod !== "card") return;
    // Wait for the DOM ref to be available after render
    const timer = setTimeout(() => {
      if (!cardMountRef.current) return;
      try {
        const elements = stripeInstance.elements();
        const card = elements.create("card", {
          style: {
            base: { fontSize: "16px", fontFamily: "'Inter', sans-serif", color: "#1A1A2E", "::placeholder": { color: "#9CA3AF" } },
            invalid: { color: "#EF4444" },
          },
          hidePostalCode: true,
        });
        card.mount(cardMountRef.current);
        setCardElement(card);
        return () => { try { card.destroy(); } catch(e) {} };
      } catch(e) { console.warn("Stripe card mount error:", e); }
    }, 50);
    return () => {
      clearTimeout(timer);
      if (cardElement) { try { cardElement.destroy(); } catch(e) {} setCardElement(null); }
    };
  }, [stripeReady, stripeInstance, payMethod]);

  const handlePay = async () => {
    setProcessing(true);
    setPayError(null);
    try {
      // 1. Create PaymentIntent via API
      const res = await fetch("/api/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Math.round(totalPrice * 100),
          currency: "eur",
          paymentMethod: payMethod,
          customerEmail: email,
          customerName: name,
          orderDetails: { ...orderDetails, delivery: del, phone, addr, nif },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao criar pagamento");
      const { clientSecret } = data;
      const oid = `ORD-${String(Math.floor(Math.random() * 9000) + 1000)}`;
      setOrderId(oid);

      // 2. Confirm with Stripe
      if (payMethod === "card") {
        if (!stripeInstance || !cardElement) throw new Error("Stripe não carregado");
        const { error } = await stripeInstance.confirmCardPayment(clientSecret, {
          payment_method: { card: cardElement, billing_details: { name, email, phone } },
        });
        if (error) throw new Error(error.message);
        setDone(true);
      } else if (payMethod === "mbway") {
        const num = (mbwayPhone || phone).replace(/^(\+351|351)/, "");
        if (!num || num.length < 9) throw new Error("Introduza o número MB WAY");
        const { error } = await stripeInstance.confirmMbWayPayment(clientSecret, {
          payment_method: { mb_way: {}, billing_details: { name, email, phone: `+351${num}` } },
        });
        if (error) throw new Error(error.message);
        setDone(true);
      } else if (payMethod === "multibanco") {
        const { error, paymentIntent } = await stripeInstance.confirmMultibancoPayment(clientSecret, {
          payment_method: { multibanco: {}, billing_details: { name, email } },
          return_url: `${window.location.origin}?order=${oid}`,
        });
        if (error) throw new Error(error.message);
        const voucher = paymentIntent?.next_action?.multibanco_display_details;
        if (voucher) setMbRef({ entity: voucher.entity, reference: voucher.reference });
        setDone(true);
      }
    } catch (err) {
      setPayError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const canSubmit = name && email && addr && (
    payMethod === "card" ? stripeReady :
    payMethod === "mbway" ? (mbwayPhone || phone).length >= 9 :
    true
  );

  if (done) {
    return (
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "60px 20px", textAlign: "center" }}>
        <div style={{ width: 80, height: 80, borderRadius: "50%", background: "#D1FAE5", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}><CheckCircle2 size={40} color={T.success} /></div>
        <h2 style={{ fontSize: 28, fontWeight: 800, margin: "0 0 8px" }}>Encomenda Confirmada!</h2>
        <p style={{ color: T.textMuted, marginBottom: 8 }}>Receberá um email com os detalhes e tracking.</p>
        {payMethod === "multibanco" && mbRef && (
          <Card style={{ padding: 20, marginBottom: 20, background: "#FEF3C7", border: "1px solid #FDE68A" }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, color: "#92400E" }}>Referência Multibanco</div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 14 }}><span style={{ color: "#92400E" }}>Entidade:</span><span style={{ fontWeight: 700, fontFamily: "monospace" }}>{mbRef.entity}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 14 }}><span style={{ color: "#92400E" }}>Referência:</span><span style={{ fontWeight: 700, fontFamily: "monospace" }}>{mbRef.reference}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 14 }}><span style={{ color: "#92400E" }}>Montante:</span><span style={{ fontWeight: 700 }}>€{totalPrice.toFixed(2)}</span></div>
            <div style={{ fontSize: 12, color: "#92400E", marginTop: 8 }}>Pague no multibanco ou homebanking. A encomenda será processada após confirmação.</div>
          </Card>
        )}
        {payMethod === "mbway" && (
          <Card style={{ padding: 20, marginBottom: 20, background: "#DBEAFE", border: "1px solid #BFDBFE" }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4, color: "#1E40AF" }}>MB WAY enviado</div>
            <div style={{ fontSize: 13, color: "#1E40AF" }}>Confirme o pagamento de €{totalPrice.toFixed(2)} na app MB WAY.</div>
          </Card>
        )}
        <Card style={{ padding: 24, textAlign: "left", marginBottom: 24 }}>
          {[["Nº Encomenda", orderId, T.primary], ["Ficheiro", file?.name], ["Total", `€${totalPrice.toFixed(2)}`], ["Pagamento", payMethod === "card" ? "Cartão" : payMethod === "mbway" ? "MB WAY" : "Multibanco"], ["Prazo", del === "express" ? "1-2 dias úteis" : "3-5 dias úteis"]].map(([l, v, c]) => (
            <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${T.border}` }}>
              <span style={{ color: T.textMuted }}>{l}</span><span style={{ fontWeight: 700, color: c || T.text }}>{v}</span>
            </div>
          ))}
        </Card>
        <Btn v="accent" sz="lg" onClick={onReset}><Plus size={18} /> Nova Encomenda</Btn>
      </div>
    );
  }

  const Input = CheckoutInput;

  return (
    <div style={{ maxWidth: 620, margin: "0 auto", padding: "30px 20px" }}>
      <Btn v="ghost" sz="sm" onClick={onBack} style={{ marginBottom: 16 }}><ArrowLeft size={16} /> Voltar</Btn>
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <Badge color={T.primary} size="md">PASSO 3 DE 3</Badge>
        <h2 style={{ fontSize: 26, fontWeight: 800, margin: "14px 0 0" }}>Finalizar Encomenda</h2>
      </div>

      {/* Contact */}
      <Card style={{ padding: 22, marginBottom: 18 }}>
        <div style={{ fontWeight: 700, marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}><Mail size={16} color={T.primary} /> Dados de Contacto</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 14px" }}>
          <Input label="Nome *" val={name} set={setName} ph="Nome completo" />
          <Input label="Email *" val={email} set={setEmail} ph="email@exemplo.com" type="email" />
          <Input label="Telefone" val={phone} set={setPhone} ph="+351 912 345 678" />
          <Input label="NIF (opcional)" val={nif} set={setNif} ph="123456789" />
        </div>
        <Input label="Morada de envio *" val={addr} set={setAddr} ph="Rua, Nº, Código Postal, Cidade" />
      </Card>

      {/* Delivery */}
      <Card style={{ padding: 22, marginBottom: 18 }}>
        <div style={{ fontWeight: 700, marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}><Truck size={16} color={T.primary} /> Entrega</div>
        <div style={{ display: "flex", gap: 10 }}>
          {[{ k: "standard", l: "Standard", d: "3-5 dias úteis", p: "€3.50", icon: "📦" }, { k: "express", l: "Expresso", d: "24-48h", p: "€8.00", icon: "⚡" }].map(o => (
            <div key={o.k} onClick={() => setDel(o.k)} style={{ flex: 1, padding: 16, borderRadius: 14, cursor: "pointer", border: `2px solid ${del === o.k ? T.primary : T.border}`, background: del === o.k ? `${T.primary}06` : "#fff", transition: "all 0.2s" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 20 }}>{o.icon}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{o.l}</div>
                  <div style={{ fontSize: 12, color: T.textMuted }}>{o.d}</div>
                </div>
              </div>
              <div style={{ fontWeight: 700, color: T.primary, marginTop: 8, fontSize: 15 }}>{o.p}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Payment Method */}
      <Card style={{ padding: 22, marginBottom: 18 }}>
        <div style={{ fontWeight: 700, marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}><CreditCard size={16} color={T.primary} /> Método de Pagamento</div>
        <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
          {[
            { k: "card", l: "Cartão", icon: CreditCard, desc: "Visa / Mastercard" },
            { k: "mbway", l: "MB WAY", icon: Smartphone, desc: "Pagamento móvel" },
            { k: "multibanco", l: "Multibanco", icon: Landmark, desc: "Referência ATM" },
          ].map(m => (
            <div key={m.k} onClick={() => setPayMethod(m.k)} style={{
              flex: 1, padding: 14, borderRadius: 14, cursor: "pointer", textAlign: "center",
              border: `2px solid ${payMethod === m.k ? T.primary : T.border}`,
              background: payMethod === m.k ? `${T.primary}06` : "#fff", transition: "all 0.2s",
            }}>
              <m.icon size={22} color={payMethod === m.k ? T.primary : T.textMuted} style={{ marginBottom: 6 }} />
              <div style={{ fontWeight: 600, fontSize: 13 }}>{m.l}</div>
              <div style={{ fontSize: 11, color: T.textMuted }}>{m.desc}</div>
            </div>
          ))}
        </div>

        {/* Stripe Card Element */}
        {payMethod === "card" && (
          <div style={{ background: "#F8FAFC", borderRadius: 14, padding: 18 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: "#555", display: "block", marginBottom: 8 }}>Dados do Cartão</label>
            <div ref={cardMountRef} style={{ padding: "14px 16px", borderRadius: 12, border: `1px solid ${T.border}`, background: "#fff", minHeight: 22 }} />
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: T.textMuted, marginTop: 10 }}>
              <Shield size={13} color={T.success} /> Pagamento seguro processado pela Stripe
            </div>
          </div>
        )}

        {/* MB WAY */}
        {payMethod === "mbway" && (
          <div style={{ background: "#F8FAFC", borderRadius: 14, padding: 18 }}>
            <Input label="Número MB WAY" val={mbwayPhone} set={v => setMbwayPhone(v.replace(/\D/g, "").slice(0, 9))} ph="912 345 678" />
            <div style={{ fontSize: 12, color: T.textMuted, display: "flex", alignItems: "center", gap: 6 }}>
              <Smartphone size={13} /> Receberá uma notificação na app MB WAY para confirmar
            </div>
          </div>
        )}

        {/* Multibanco */}
        {payMethod === "multibanco" && (
          <div style={{ background: "#F8FAFC", borderRadius: 14, padding: 18, textAlign: "center" }}>
            <Landmark size={28} color={T.primary} style={{ marginBottom: 8 }} />
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>Referência Multibanco</div>
            <div style={{ fontSize: 13, color: T.textMuted }}>Após confirmar, receberá os dados de pagamento por email. A encomenda será processada após confirmação.</div>
          </div>
        )}
      </Card>

      {/* Error */}
      {payError && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", borderRadius: 12, background: "#FEE2E2", border: "1px solid #FECACA", marginBottom: 18 }}>
          <AlertCircle size={18} color={T.danger} />
          <span style={{ fontSize: 13, color: "#991B1B", fontWeight: 500, flex: 1 }}>{payError}</span>
          <button onClick={() => setPayError(null)} style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}><X size={14} color="#991B1B" /></button>
        </div>
      )}

      {/* Order Summary & Submit */}
      <Card style={{ padding: 22, marginBottom: 20 }}>
        <div style={{ fontWeight: 700, marginBottom: 14 }}>Resumo</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 14, marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: T.textMuted }}>Impressão</span><span style={{ fontWeight: 600 }}>€{(pr?.total || 0).toFixed(2)}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: T.textMuted }}>Envio ({del === "express" ? "Expresso" : "Standard"})</span><span style={{ fontWeight: 600 }}>€{del === "express" ? "8.00" : "3.50"}</span></div>
          <div style={{ height: 1, background: T.border, margin: "6px 0" }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18 }}><span style={{ fontWeight: 700 }}>Total</span><span style={{ fontWeight: 900, color: T.primary }}>€{totalPrice.toFixed(2)}</span></div>
          <div style={{ fontSize: 12, color: T.textMuted, textAlign: "right" }}>IVA não incluído</div>
        </div>
        <Btn v="accent" sz="lg" style={{ width: "100%", justifyContent: "center" }} onClick={handlePay} disabled={!canSubmit || processing}>
          {processing ? <><RefreshCw size={18} style={{ animation: "spin 1s linear infinite" }} /> A processar...</> : <><CreditCard size={18} /> Pagar €{totalPrice.toFixed(2)}</>}
        </Btn>
        {!canSubmit && !processing && (
          <div style={{ fontSize: 12, color: T.textMuted, textAlign: "center", marginTop: 8 }}>
            {payMethod === "card" && !stripeReady ? "A carregar Stripe..." : "Preencha todos os campos obrigatórios"}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ================================================================
   PAGE: TRACKING
   ================================================================ */
function TrackingPage() {
  const [tid, setTid] = useState(""); const [found, setFound] = useState(null);
  const search = () => { const o = ORDERS_INIT.find(o => o.id.toLowerCase() === tid.toLowerCase()); setFound(o || "nf"); };
  const flow = ["pending", "queue", "printing", "postprocess", "quality", "shipping", "delivered"];

  return (
    <div style={{ maxWidth: 580, margin: "0 auto", padding: "50px 20px" }}>
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <h2 style={{ fontSize: 28, fontWeight: 800, margin: "0 0 8px" }}>Acompanhar Encomenda</h2>
        <p style={{ color: T.textMuted }}>Introduza o número da sua encomenda</p>
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 28 }}>
        <input value={tid} onChange={e => setTid(e.target.value)} onKeyDown={e => e.key === "Enter" && search()}
          placeholder="Ex: ORD-0042" style={{ flex: 1, padding: "14px 18px", borderRadius: 14, border: `1px solid ${T.border}`, fontSize: 16, fontFamily: "inherit", outline: "none" }} />
        <Btn v="accent" sz="lg" onClick={search}><Search size={18} /></Btn>
      </div>
      {found === "nf" && (
        <Card style={{ padding: 28, textAlign: "center" }}><AlertCircle size={36} color={T.danger} style={{ marginBottom: 10 }} /><div style={{ fontWeight: 700 }}>Não encontrada</div><div style={{ color: T.textMuted, marginTop: 4 }}>Verifique o número e tente novamente.</div></Card>
      )}
      {found && found !== "nf" && (
        <Card style={{ padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <div><div style={{ fontWeight: 800, fontSize: 20, color: T.primary }}>{found.id}</div><div style={{ color: T.textMuted, fontSize: 13 }}>{found.file}</div></div>
            <Badge color={STATUS_MAP[found.status]?.color} bg={STATUS_MAP[found.status]?.bg} size="md">{STATUS_MAP[found.status]?.label}</Badge>
          </div>
          <div style={{ paddingLeft: 30, position: "relative" }}>
            {flow.map((s, i) => {
              const ci = flow.indexOf(found.status === "curing" ? "printing" : found.status);
              const done = i <= ci, active = i === ci;
              return (
                <div key={s} style={{ display: "flex", alignItems: "flex-start", marginBottom: i < flow.length - 1 ? 22 : 0, position: "relative" }}>
                  <div style={{ width: 22, height: 22, borderRadius: 11, position: "absolute", left: -30, background: done ? T.primary : "#E5E7EB", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: active ? `0 0 0 4px ${T.primary}30` : "none" }}>
                    {done ? <Check size={12} color="#fff" /> : <div style={{ width: 6, height: 6, borderRadius: 3, background: "#CCC" }} />}
                  </div>
                  {i < flow.length - 1 && <div style={{ position: "absolute", left: -20, top: 22, width: 2, height: 22, background: done && i < ci ? T.primary : "#E5E7EB" }} />}
                  <span style={{ fontWeight: 600, fontSize: 14, color: done ? T.text : "#CCC" }}>{STATUS_MAP[s]?.label}</span>
                </div>
              );
            })}
          </div>
        </Card>
      )}
      <div style={{ marginTop: 20, padding: 14, background: `${T.primary}08`, borderRadius: 12, textAlign: "center", fontSize: 13, color: T.textMuted }}>
        Teste: <strong style={{ color: T.primary }}>ORD-0041</strong> · <strong style={{ color: T.primary }}>ORD-0042</strong> · <strong style={{ color: T.primary }}>ORD-0043</strong>
      </div>
    </div>
  );
}

/* ================================================================
   PAGE: FARM DASHBOARD
   ================================================================ */
function FarmPage() {
  const [orders, setOrders] = useState(ORDERS_INIT);
  const [printers, setPrinters] = useState(PRINTERS_INIT);
  const [view, setView] = useState("overview");
  const [sel, setSel] = useState(null);
  const [filter, setFilter] = useState("all");

  const active = orders.filter(o => !["delivered", "cancelled"].includes(o.status));
  const rev = orders.reduce((s, o) => s + o.price, 0);
  const busy = printers.filter(p => p.status === "printing").length;
  const idle = printers.filter(p => p.status === "idle").length;

  const advance = id => {
    const fl = ["pending", "queue", "printing", "postprocess", "quality", "shipping", "delivered"];
    setOrders(p => p.map(o => { if (o.id !== id) return o; const i = fl.indexOf(o.status); return i < fl.length - 1 ? { ...o, status: fl[i + 1] } : o; }));
  };
  const assign = (oid, pid) => {
    setOrders(p => p.map(o => o.id === oid ? { ...o, printer: pid, status: "printing" } : o));
    setPrinters(p => p.map(pr => pr.id === pid ? { ...pr, status: "printing", job: oid, progress: 0 } : pr));
  };
  const filtered = filter === "all" ? orders : orders.filter(o => o.status === filter);

  if (view === "overview") return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div><h2 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Dashboard Farm</h2><p style={{ color: T.textMuted, margin: "4px 0 0", fontSize: 14 }}>Visão geral da operação</p></div>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn v="secondary" sz="sm" onClick={() => setView("orders")}><FileText size={16} /> Encomendas</Btn>
          <Btn v="secondary" sz="sm" onClick={() => setView("printers")}><Printer size={16} /> Impressoras</Btn>
        </div>
      </div>
      <div style={{ display: "flex", gap: 14, marginBottom: 24, flexWrap: "wrap" }}>
        <Stat label="Ativas" value={active.length} sub="+2 hoje" icon={Package} color={T.primary} trend="up" />
        <Stat label="Impressoras" value={`${busy}/${printers.length}`} sub={`${idle} livres`} icon={Printer} color={T.success} />
        <Stat label="Receita" value={`€${rev.toFixed(0)}`} sub="+18% mês" icon={TrendingUp} color={T.warning} trend="up" />
        <Stat label="Tempo Médio" value="4.2h" sub="por encomenda" icon={Clock} color="#3B82F6" />
      </div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 12 }}>Impressoras</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 12 }}>
          {printers.map(p => (
            <Card key={p.id} style={{ padding: 16 }} hover onClick={() => setView("printers")}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontSize: 20 }}>{p.type === "fdm" ? "🖨️" : "💎"}</span>
                <Badge color={p.status === "printing" ? T.success : p.status === "idle" ? T.textMuted : T.purple} bg={p.status === "printing" ? "#D1FAE5" : p.status === "idle" ? "#F1F5F9" : "#EDE9FE"}>
                  {p.status === "printing" ? "A imprimir" : p.status === "idle" ? "Livre" : "Cura"}
                </Badge>
              </div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{p.name}</div>
              {p.status === "printing" && (<>
                <Progress val={p.progress} color={T.success} style={{ marginTop: 8 }} />
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: 12, color: T.textMuted }}><span>{p.job}</span><span>{p.progress}%</span></div>
              </>)}
            </Card>
          ))}
        </div>
      </div>
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>Encomendas</div>
          <Btn v="ghost" sz="sm" onClick={() => setView("orders")}>Ver todas <ChevronRight size={16} /></Btn>
        </div>
        <Card style={{ overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead><tr style={{ background: "#F8FAFC" }}>
              {["ID", "Cliente", "Ficheiro", "Tech", "Estado", "Preço", ""].map(h => <th key={h} style={{ padding: "11px 14px", textAlign: "left", fontWeight: 600, color: T.textMuted, fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5 }}>{h}</th>)}
            </tr></thead>
            <tbody>
              {orders.slice(0, 5).map(o => (
                <tr key={o.id} style={{ borderTop: `1px solid ${T.border}` }}>
                  <td style={{ padding: "11px 14px", fontWeight: 700, color: T.primary }}>{o.id}</td>
                  <td style={{ padding: "11px 14px" }}>{o.client}</td>
                  <td style={{ padding: "11px 14px", fontFamily: "monospace", fontSize: 12 }}>{o.file}</td>
                  <td style={{ padding: "11px 14px" }}><Badge color={o.tech === "fdm" ? T.warning : T.purple}>{o.tech.toUpperCase()}</Badge></td>
                  <td style={{ padding: "11px 14px" }}><Badge color={STATUS_MAP[o.status]?.color} bg={STATUS_MAP[o.status]?.bg}>{STATUS_MAP[o.status]?.label}</Badge></td>
                  <td style={{ padding: "11px 14px", fontWeight: 600 }}>€{o.price.toFixed(2)}</td>
                  <td style={{ padding: "11px 14px" }}>{!["delivered", "cancelled"].includes(o.status) && <Btn v="ghost" sz="sm" onClick={() => advance(o.id)}><ChevronRight size={15} /></Btn>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );

  if (view === "orders") return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
        <Btn v="ghost" sz="sm" onClick={() => setView("overview")}><ArrowLeft size={16} /></Btn>
        <h2 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>Encomendas</h2>
      </div>
      <div style={{ display: "flex", gap: 6, marginBottom: 18, flexWrap: "wrap" }}>
        {[{ k: "all", l: "Todas" }, ...Object.entries(STATUS_MAP).map(([k, v]) => ({ k, l: v.label }))].map(f => (
          <Btn key={f.k} v={filter === f.k ? "accent" : "secondary"} sz="sm" onClick={() => setFilter(f.k)}>{f.l}</Btn>
        ))}
      </div>
      {sel && (
        <Card style={{ padding: 22, marginBottom: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
            <div><div style={{ fontWeight: 800, fontSize: 20, color: T.primary }}>{sel.id}</div><div style={{ color: T.textMuted, fontSize: 13 }}>{sel.client} · {sel.email}</div></div>
            <Btn v="ghost" sz="sm" onClick={() => setSel(null)}><X size={16} /></Btn>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 16 }}>
            {[["Ficheiro", sel.file], ["Tech/Mat", `${sel.tech.toUpperCase()} - ${sel.material}`], ["Volume", `${sel.volume} cm³`], ["Preço", `€${sel.price.toFixed(2)}`], ["Data", sel.date], ["Prioridade", sel.priority === "high" ? "Alta" : "Normal"]].map(([l, v]) => (
              <div key={l}><div style={{ fontSize: 11, color: T.textMuted }}>{l}</div><div style={{ fontWeight: 600, marginTop: 2, fontSize: 14 }}>{v}</div></div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {!["delivered", "cancelled"].includes(sel.status) && <Btn v="accent" sz="sm" onClick={() => { advance(sel.id); setSel(null); }}><ChevronRight size={15} /> Avançar</Btn>}
            {["pending", "queue"].includes(sel.status) && printers.filter(p => p.status === "idle" && p.type === sel.tech).map(p => (
              <Btn key={p.id} v="success" sz="sm" onClick={() => { assign(sel.id, p.id); setSel(null); }}>→ {p.name}</Btn>
            ))}
            <Btn v="danger" sz="sm" onClick={() => { setOrders(p => p.map(o => o.id === sel.id ? { ...o, status: "cancelled" } : o)); setSel(null); }}><X size={14} /> Cancelar</Btn>
          </div>
        </Card>
      )}
      <Card style={{ overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead><tr style={{ background: "#F8FAFC" }}>
            {["ID", "Cliente", "Tech", "Estado", "Impressora", "Preço", "Prior."].map(h => <th key={h} style={{ padding: "10px 12px", textAlign: "left", fontWeight: 600, color: T.textMuted, fontSize: 11, textTransform: "uppercase" }}>{h}</th>)}
          </tr></thead>
          <tbody>
            {filtered.map(o => (
              <tr key={o.id} onClick={() => setSel(o)} style={{ borderTop: `1px solid ${T.border}`, cursor: "pointer", background: sel?.id === o.id ? `${T.primary}06` : "transparent" }}>
                <td style={{ padding: "10px 12px", fontWeight: 700, color: T.primary }}>{o.id}</td>
                <td style={{ padding: "10px 12px" }}>{o.client}</td>
                <td style={{ padding: "10px 12px" }}><Badge color={o.tech === "fdm" ? T.warning : T.purple}>{o.tech.toUpperCase()}</Badge></td>
                <td style={{ padding: "10px 12px" }}><Badge color={STATUS_MAP[o.status]?.color} bg={STATUS_MAP[o.status]?.bg}>{STATUS_MAP[o.status]?.label}</Badge></td>
                <td style={{ padding: "10px 12px", fontSize: 12 }}>{o.printer ? printers.find(p => p.id === o.printer)?.name || "—" : "—"}</td>
                <td style={{ padding: "10px 12px", fontWeight: 600 }}>€{o.price.toFixed(2)}</td>
                <td style={{ padding: "10px 12px" }}>{o.priority === "high" ? <Badge color={T.danger} bg="#FEE2E2">Alta</Badge> : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );

  if (view === "printers") return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
        <Btn v="ghost" sz="sm" onClick={() => setView("overview")}><ArrowLeft size={16} /></Btn>
        <h2 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>Impressoras</h2>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 16 }}>
        {printers.map(p => (
          <Card key={p.id} style={{ padding: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <span style={{ fontSize: 28 }}>{p.type === "fdm" ? "🖨️" : "💎"}</span>
                <div><div style={{ fontWeight: 700, fontSize: 15 }}>{p.name}</div><div style={{ fontSize: 12, color: T.textMuted }}>{p.type.toUpperCase()}</div></div>
              </div>
              <Badge color={p.status === "printing" ? T.success : p.status === "idle" ? T.textMuted : T.purple} bg={p.status === "printing" ? "#D1FAE5" : p.status === "idle" ? "#F1F5F9" : "#EDE9FE"} size="md">
                {p.status === "printing" ? "A imprimir" : p.status === "idle" ? "Disponível" : "Cura"}
              </Badge>
            </div>
            {p.status === "printing" && (
              <div style={{ background: "#F8FAFC", borderRadius: 12, padding: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}><span style={{ fontWeight: 600 }}>{p.job}</span><span style={{ fontWeight: 700, color: T.success }}>{p.progress}%</span></div>
                <Progress val={p.progress} color={T.success} h={8} />
                <div style={{ fontSize: 12, color: T.textMuted, marginTop: 6 }}>ETA: {p.eta}</div>
              </div>
            )}
            {p.status === "idle" && (
              <div style={{ background: "#F8FAFC", borderRadius: 12, padding: 14, textAlign: "center" }}>
                <div style={{ color: "#AAA", fontSize: 13, marginBottom: 8 }}>Sem trabalho</div>
                {orders.filter(o => ["pending", "queue"].includes(o.status) && o.tech === p.type).slice(0, 2).map(o => (
                  <Btn key={o.id} v="success" sz="sm" style={{ margin: 2 }} onClick={() => assign(o.id, p.id)}>Atribuir {o.id}</Btn>
                ))}
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ================================================================
   MAIN APP
   ================================================================ */
/* ================================================================
   GDPR COOKIE BANNER
   ================================================================ */
function CookieBanner() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <div style={{
      position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 200,
      background: "rgba(15,15,26,0.95)", backdropFilter: "blur(12px)",
      padding: "16px 24px", borderTop: "1px solid rgba(255,255,255,0.1)",
    }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1, minWidth: 300 }}>
          <Cookie size={20} color="#94A3B8" />
          <span style={{ fontSize: 14, color: "#CBD5E1", lineHeight: 1.5 }}>
            Utilizamos cookies para melhorar a sua experiência. Ao continuar, concorda com a nossa política de privacidade.
          </span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => setVisible(false)}
            style={{ padding: "8px 20px", borderRadius: 10, border: "1px solid #475569", background: "transparent", color: "#94A3B8", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
            Rejeitar
          </button>
          <button onClick={() => setVisible(false)}
            style={{ padding: "8px 20px", borderRadius: 10, border: "none", background: T.primary, color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
            Aceitar
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================================================================
   MAIN APP
   ================================================================ */
export default function App() {
  const [page, setPage] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", h); return () => window.removeEventListener("scroll", h);
  }, []);

  return (
    <div style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", color: T.text, minHeight: "100vh", background: "#fff" }}>
      {/* ─── NAVBAR ─── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        background: scrolled || page !== "home" ? "rgba(255,255,255,0.95)" : "transparent",
        backdropFilter: scrolled || page !== "home" ? "blur(12px)" : "none",
        borderBottom: scrolled || page !== "home" ? `1px solid ${T.border}` : "1px solid transparent",
        transition: "all 0.3s ease", padding: "0 24px",
      }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", height: 64 }}>
          <div onClick={() => setPage("home")} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: T.primary, display: "flex", alignItems: "center", justifyContent: "center" }}><Layers size={18} color="#fff" /></div>
            <span style={{ fontWeight: 800, fontSize: 17, color: scrolled || page !== "home" ? T.text : "#fff" }}>Print3D Farm</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {[
              { k: "home", l: "Início", i: Home },
              { k: "order", l: "Pedir Orçamento", i: Upload },
              { k: "tracking", l: "Acompanhar", i: Search },
            ].map(n => (
              <button key={n.k} onClick={() => setPage(n.k)}
                style={{
                  background: page === n.k ? (scrolled || page !== "home" ? `${T.primary}10` : "rgba(255,255,255,0.15)") : "transparent",
                  border: "none", borderRadius: 10, padding: "8px 16px", fontSize: 14, fontWeight: 600, cursor: "pointer",
                  color: scrolled || page !== "home" ? (page === n.k ? T.primary : T.textMuted) : (page === n.k ? "#fff" : "rgba(255,255,255,0.7)"),
                  display: "flex", alignItems: "center", gap: 6, transition: "all 0.2s",
                }}>
                <n.i size={16} /> {n.l}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* ─── PUBLIC PAGES ─── */}
      <div style={{ paddingTop: page === "home" ? 0 : 64 }}>
        {page === "home" && <LandingPage onNavigate={setPage} />}
        {page === "order" && <OrderPage />}
        {page === "tracking" && <TrackingPage />}
      </div>

      {/* ─── GDPR ─── */}
      <CookieBanner />

      {/* ─── ANIMATIONS ─── */}
      <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
