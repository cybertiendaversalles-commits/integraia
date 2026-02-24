import { useState, useEffect, useCallback } from "react";

// ─── PALETTE ────────────────────────────────────────────────────────────────
const C = {
  violet: "#6A4CFF",
  turquoise: "#00C2C7",
  magenta: "#FF4DA6",
  green: "#4CAF50",
  gold: "#FFC857",
  blue: "#2E86FF",
  lilaLight: "#C8B6FF",
  coral: "#FF7F6B",
  greenLight: "#8ED081",
  sky: "#A0E7E5",
  bg: "#F5F7FA",
  dark: "#2A2A33",
};

// ─── DATA ────────────────────────────────────────────────────────────────────
const MODULES = [
  { id: "dashboard", icon: "✦", label: "Panel", color: C.violet },
  { id: "biometria", icon: "❤️", label: "Salud Física", color: C.magenta },
  { id: "ciclo", icon: "🌙", label: "Ciclo", color: C.lilaLight },
  { id: "mental", icon: "🧠", label: "Salud Mental", color: C.blue },
  { id: "medicamentos", icon: "💊", label: "Medicamentos", color: C.green },
  { id: "sintomas", icon: "🔍", label: "Síntomas IA", color: C.turquoise },
  { id: "diario", icon: "📖", label: "Diario", color: C.gold },
  { id: "relaciones", icon: "👥", label: "Relaciones", color: C.coral },
  { id: "suenos", icon: "☁️", label: "Sueños", color: C.sky },
  { id: "evolucion", icon: "🌱", label: "Evolución", color: C.greenLight },
];

const MEDICAMENTOS_MFM = [
  { nombre: "Levotiroxina", dosis: "25mg L-V / 50mg S-D", horario: "🌅 Mañana" },
  { nombre: "Losartán potásico", dosis: "50mg", horario: "🌅 Mañana" },
  { nombre: "Escitalopram", dosis: "10mg", horario: "🌅 Mañana" },
  { nombre: "Microgynon Suave", dosis: "Anticonceptivo hormonal", horario: "📅 Diario" },
  { nombre: "Melatonina", dosis: "6mg", horario: "🌙 Noche" },
];

const SUPLEMENTOS_MFM = [
  "Omega 3", "Complejo B", "Vitamina D3+K2", "Vitamina C",
  "L-Teanina", "Bisglicinato de Magnesio", "Ashwagandha", "Probióticos"
];

const DIAGNOSTICOS_MFM = [
  { nombre: "Hipotiroidismo", tipo: "médico", color: C.blue },
  { nombre: "Hipertensión Arterial", tipo: "médico", color: C.magenta },
  { nombre: "Taquicardia Sinusal", tipo: "médico", color: C.coral },
  { nombre: "Estrés Crónico", tipo: "salud mental", color: C.gold },
  { nombre: "Ansiedad", tipo: "salud mental", color: C.violet },
  { nombre: "Depresión", tipo: "salud mental", color: C.turquoise },
];

const FASES_CICLO = [
  { fase: "Menstruación", dias: "1-5", energia: 3, animo: 4, libido: 2, icon: "🩸", color: C.magenta },
  { fase: "Folicular", dias: "6-13", energia: 8, animo: 8, libido: 6, icon: "🌱", color: C.green },
  { fase: "Ovulación", dias: "14-16", energia: 9, animo: 9, libido: 9, icon: "✨", color: C.gold },
  { fase: "Lútea", dias: "17-28", energia: 5, animo: 5, libido: 4, icon: "🌙", color: C.violet },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function ScaleBar({ value, max = 10, color }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ flex: 1, height: 8, background: "#E8EAF0", borderRadius: 99, overflow: "hidden" }}>
        <div style={{
          width: `${(value / max) * 100}%`, height: "100%",
          background: `linear-gradient(90deg, ${color}80, ${color})`,
          borderRadius: 99, transition: "width 0.6s ease"
        }} />
      </div>
      <span style={{ fontSize: 13, fontWeight: 700, color, minWidth: 24 }}>{value}</span>
    </div>
  );
}

function Card({ children, style = {}, glow }) {
  return (
    <div style={{
      background: "#fff",
      borderRadius: 20,
      padding: "20px 24px",
      boxShadow: glow
        ? `0 4px 30px ${glow}30, 0 1px 8px rgba(0,0,0,0.06)`
        : "0 2px 16px rgba(0,0,0,0.07)",
      border: `1px solid ${glow ? glow + "20" : "#F0F1F8"}`,
      ...style
    }}>
      {children}
    </div>
  );
}

function Tag({ label, color }) {
  return (
    <span style={{
      background: color + "18", color, border: `1px solid ${color}35`,
      borderRadius: 99, padding: "3px 12px", fontSize: 12, fontWeight: 600
    }}>{label}</span>
  );
}

function SectionTitle({ icon, title, color }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
      <div style={{
        width: 36, height: 36, borderRadius: 12,
        background: `linear-gradient(135deg, ${color}30, ${color}15)`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 18, border: `1px solid ${color}30`
      }}>{icon}</div>
      <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: C.dark, letterSpacing: -0.3 }}>{title}</h2>
    </div>
  );
}

// ─── PANELS ──────────────────────────────────────────────────────────────────

function Dashboard({ registros }) {
  // Importar utilidades de exportación (import dinámico compatible con React)
  const [exporters, setExporters] = useState({ exportToExcel: null, exportToPDF: null });
  useEffect(() => {
    async function loadExporters() {
      // Forzar recarga limpia de los módulos para evitar problemas de caché en Vite
      const excel = await import(/* @vite-ignore */'./exportUtils?' + Date.now());
      const pdf = await import(/* @vite-ignore */'./exportUtilsPDF?' + Date.now());
      setExporters({ exportToExcel: excel.exportToExcel, exportToPDF: pdf.exportToPDF });
    }
    loadExporters();
  }, []);
    // Recordatorio si no hay registro de hoy
    const hoyStr = new Date().toISOString().split('T')[0];
    const registroHoy = registros.find(r => r.fecha === hoyStr);
    const mostrarRecordatorio = !registroHoy;
  const [rango, setRango] = useState('semana');
  const ultimo = registros.length > 0 ? registros[registros.length - 1] : null;
  const hoy = new Date();
  // Filtrar registros según rango
  const filtrarPorRango = (registros, rango) => {
    if (rango === 'semana') {
      const hace7 = new Date(hoy);
      hace7.setDate(hoy.getDate() - 6);
      return registros.filter(r => new Date(r.fecha) >= hace7);
    }
    if (rango === 'mes') {
      const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
      return registros.filter(r => new Date(r.fecha) >= inicioMes);
    }
    if (rango === 'año') {
      const inicioAño = new Date(hoy.getFullYear(), 0, 1);
      return registros.filter(r => new Date(r.fecha) >= inicioAño);
    }
    return registros;
  };
  const registrosFiltrados = filtrarPorRango(registros, rango);
  const areas = [
    { label: "Energía", value: ultimo?.energia ?? 6, color: C.gold, icon: "⚡" },
    { label: "Ánimo", value: ultimo?.animo ?? 6, color: C.violet, icon: "😊" },
    { label: "Ansiedad", value: 10 - (ultimo?.ansiedad ?? 4), color: C.turquoise, icon: "🧘" },
    { label: "Sueño", value: ultimo?.sueño ?? 7, color: C.blue, icon: "🌙", max: 10 },
  ];

  const examenes = [
    { param: "Colesterol total", valor: "199 mg/dL", estado: "✅ Normal" },
    { param: "HDL", valor: "54 mg/dL", estado: "⚠️ Moderado" },
    { param: "Triglicéridos", valor: "97 mg/dL", estado: "✅ Normal" },
    { param: "Glucosa ayunas", valor: "81 mg/dL", estado: "✅ Normal" },
    { param: "Microalbuminuria", valor: "18 mg/g", estado: "⚠️ Vigilar" },
    { param: "Albúmina urinaria", valor: "27.5 mg/L", estado: "⚠️ Elevada" },
  ];

  // Mensaje de bienvenida según hora
  const hora = new Date().getHours();
  let saludo = "Hola";
  if (hora < 6) saludo = "Madrugadora";
  else if (hora < 12) saludo = "Buenos días";
  else if (hora < 18) saludo = "Buenas tardes";
  else saludo = "Buenas noches";

  // Alertas y recomendaciones automáticas
  const alertas = [];
  if (ultimo) {
    if (ultimo.energia <= 4) alertas.push({ icon: "⚡", text: "Energía baja: prioriza descanso y alimentación." });
    if (ultimo.animo <= 4) alertas.push({ icon: "😊", text: "Ánimo bajo: realiza una actividad que disfrutes." });
    if (ultimo.ansiedad >= 7) alertas.push({ icon: "🧘", text: "Ansiedad alta: prueba respiración consciente o meditación." });
    if (ultimo.sueño < 6) alertas.push({ icon: "🌙", text: "Dormiste poco: intenta dormir más esta noche." });
    if (!ultimo.sintoma && !ultimo.nota) alertas.push({ icon: "🔍", text: "No registraste síntomas ni notas hoy. ¡Haz tu registro diario!" });
  }

  // Accesos rápidos
  const QuickActions = ({ onRegistrarDia }) => (
    <div style={{ display: "flex", gap: 14, margin: "18px 0 0" }}>
      <button
        style={{ ...btnStyle(C.magenta), padding: "10px 18px", fontSize: 13 }}
        onClick={onRegistrarDia}
      >
        Registrar día ✍️
      </button>
      <button style={{ ...btnStyle(C.turquoise), padding: "10px 18px", fontSize: 13 }} onClick={() => alert('Ir a síntomas IA (implementa navegación)') }>
        Explorar síntoma 🔍
      </button>
    </div>
  );

  // Gráficos de tendencias (simple, solo líneas de evolución)
  const TrendChart = ({ label, color, data, min = 0, max = 10 }) => (
    <div style={{ flex: 1, minWidth: 120 }}>
      <div style={{ fontSize: 12, color: color, fontWeight: 700, marginBottom: 4 }}>{label}</div>
      <svg width="100%" height="40" viewBox="0 0 100 40" style={{ background: color + '10', borderRadius: 8 }}>
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2"
          points={data.map((v, i) => `${(i / (data.length - 1 || 1)) * 100},${40 - ((v - min) / (max - min)) * 36}`).join(' ')}
        />
      </svg>
    </div>
  );

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
      {/* Banner de recordatorio */}
      {mostrarRecordatorio && (
        <div style={{ gridColumn: '1/-1', marginBottom: 10 }}>
          <Card glow={C.gold} style={{ background: C.gold + '10', border: `1px solid ${C.gold}40`, display: 'flex', alignItems: 'center', gap: 18 }}>
            <span style={{ fontSize: 22, color: C.gold }}>⏰</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: C.dark }}>¿Cómo te sientes hoy?</div>
              <div style={{ fontSize: 13, color: '#666', marginTop: 2 }}>No olvides registrar tu estado de ánimo, energía y sueño para llevar tu seguimiento diario.</div>
            </div>
            <button
              style={{ ...btnStyle(C.gold), padding: '10px 18px', fontSize: 13 }}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >Registrar ahora</button>
          </Card>
        </div>
      )}
      {/* Bienvenida personalizada, accesos rápidos y exportación */}
      <div style={{ gridColumn: "1/-1" }}>
        <Card glow={C.violet}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 18 }}>
            <div>
              <p style={{ margin: 0, fontSize: 13, color: "#888", fontWeight: 500 }}>{saludo}</p>
              <h1 style={{ margin: "4px 0 6px", fontSize: 26, fontWeight: 800, color: C.dark }}>
                María Fernanda ✨
              </h1>
              <p style={{ margin: 0, fontSize: 14, color: "#666" }}>
                30 años · Cali · ♋ Cáncer · {new Date().toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" })}
              </p>
              <QuickActions onRegistrarDia={() => window.setActiveModule && window.setActiveModule('biometria')} />
              {/* Botones de exportar */}
              <div style={{ marginTop: 12, display: 'flex', gap: 10 }}>
                <button
                  style={{ ...btnStyle(C.green), padding: '8px 16px', fontSize: 13 }}
                  onClick={() => exporters.exportToExcel && exporters.exportToExcel(registros)}
                  title="Exportar a Excel"
                  disabled={!exporters.exportToExcel}
                >Exportar Excel</button>
                <button
                  style={{ ...btnStyle(C.blue), padding: '8px 16px', fontSize: 13 }}
                  onClick={() => exporters.exportToPDF && exporters.exportToPDF(registros)}
                  title="Exportar a PDF"
                  disabled={!exporters.exportToPDF}
                >Exportar PDF</button>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{
                background: `linear-gradient(135deg, ${C.violet}, ${C.magenta})`,
                borderRadius: 16, padding: "10px 18px", color: "#fff"
              }}>
                <div style={{ fontSize: 11, opacity: 0.8, marginBottom: 2 }}>Índice de bienestar</div>
                <div style={{ fontSize: 28, fontWeight: 800 }}>
                  {ultimo ? Math.round(((ultimo.animo + ultimo.energia + (10 - ultimo.ansiedad)) / 3) * 10) : "—"}
                  <span style={{ fontSize: 14, fontWeight: 400 }}>/100</span>
                </div>
              </div>
            </div>
          </div>
          {ultimo && (
            <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
              {areas.map(a => (
                <div key={a.label} style={{
                  background: a.color + "10", borderRadius: 12, padding: "10px 14px",
                  border: `1px solid ${a.color}20`
                }}>
                  <div style={{ fontSize: 18, marginBottom: 4 }}>{a.icon}</div>
                  <div style={{ fontSize: 12, color: "#888", marginBottom: 4 }}>{a.label}</div>
                  <ScaleBar value={a.value} color={a.color} />
                </div>
              ))}
            </div>
          )}
          {/* Alertas y recomendaciones automáticas */}
          {alertas.length > 0 && (
            <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 8 }}>
              {alertas.map((a, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, background: C.gold + "10", borderRadius: 8, padding: "8px 12px", border: `1px solid ${C.gold}30` }}>
                  <span style={{ fontSize: 16 }}>{a.icon}</span>
                  <span style={{ fontSize: 13, color: C.dark }}>{a.text}</span>
                </div>
              ))}
            </div>
          )}
          {/* Selector de rango y gráficas de tendencias */}
          <div style={{ marginTop: 22 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}>
              <span style={{ fontSize: 13, color: "#666", fontWeight: 600 }}>Ver evolución por:</span>
              {['semana', 'mes', 'año'].map(opt => (
                <button
                  key={opt}
                  onClick={() => setRango(opt)}
                  style={{
                    padding: "6px 16px",
                    borderRadius: 12,
                    border: "none",
                    background: rango === opt ? C.violet : "#F0F1F8",
                    color: rango === opt ? "#fff" : C.dark,
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: "pointer",
                    boxShadow: rango === opt ? `0 2px 8px ${C.violet}30` : "none",
                    transition: "all 0.15s"
                  }}
                >
                  {opt.charAt(0).toUpperCase() + opt.slice(1)}
                </button>
              ))}
            </div>
            {registrosFiltrados.length > 1 ? (
              <div style={{ display: "flex", gap: 18 }}>
                <TrendChart label="Ánimo" color={C.violet} data={registrosFiltrados.map(r => r.animo)} />
                <TrendChart label="Energía" color={C.gold} data={registrosFiltrados.map(r => r.energia)} />
                <TrendChart label="Ansiedad" color={C.turquoise} data={registrosFiltrados.map(r => r.ansiedad)} max={10} />
                <TrendChart label="Sueño" color={C.blue} data={registrosFiltrados.map(r => r.sueño)} max={10} />
              </div>
            ) : (
              <div style={{ color: "#888", fontSize: 13, marginTop: 10 }}>No hay suficientes registros en este periodo.</div>
            )}
          </div>
        </Card>
      </div>

      {/* Diagnósticos */}
      <Card>
        <SectionTitle icon="🩺" title="Diagnósticos activos" color={C.blue} />
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {DIAGNOSTICOS_MFM.map(d => (
            <div key={d.nombre} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 14, color: C.dark, fontWeight: 500 }}>{d.nombre}</span>
              <Tag label={d.tipo} color={d.color} />
            </div>
          ))}
        </div>
      </Card>

      {/* Exámenes feb 2026 */}
      <Card>
        <SectionTitle icon="🔬" title="Exámenes Feb 2026" color={C.turquoise} />
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {examenes.map(e => (
            <div key={e.param} style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "6px 10px", background: "#F8F9FD", borderRadius: 10
            }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.dark }}>{e.param}</div>
                <div style={{ fontSize: 12, color: "#888" }}>{e.valor}</div>
              </div>
              <span style={{ fontSize: 12 }}>{e.estado}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Condiciones especiales */}
      <Card style={{ gridColumn: "1/-1" }}>
        <SectionTitle icon="🧬" title="Perfil biológico especial" color={C.green} />
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {[
            { label: "Afantasía", icon: "👁️", desc: "Sin imágenes mentales", color: C.violet },
            { label: "Hipermovilidad articular", icon: "🦵", desc: "Hiperlaxitud", color: C.coral },
            { label: "Ciclo modulado por AO", icon: "💊", desc: "Microgynon Suave", color: C.magenta },
          ].map(c => (
            <div key={c.label} style={{
              flex: 1, minWidth: 180, background: c.color + "10",
              borderRadius: 14, padding: "14px 16px", border: `1px solid ${c.color}25`
            }}>
              <div style={{ fontSize: 22, marginBottom: 6 }}>{c.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.dark }}>{c.label}</div>
              <div style={{ fontSize: 12, color: "#888", marginTop: 2 }}>{c.desc}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function BiometriaPanel({ registros, onAdd }) {
  const [form, setForm] = useState({ fecha: new Date().toISOString().split("T")[0], animo: 6, ansiedad: 4, energia: 6, sueño: 7, sintoma: "", nota: "" });

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
      <Card glow={C.magenta}>
        <SectionTitle icon="📊" title="Registrar hoy" color={C.magenta} />
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {[
            { key: "animo", label: "Estado de ánimo", color: C.violet },
            { key: "energia", label: "Energía física", color: C.gold },
            { key: "ansiedad", label: "Ansiedad", color: C.turquoise },
            { key: "sueño", label: "Horas de sueño", color: C.blue, max: 12 },
          ].map(f => (
            <div key={f.key}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#555" }}>{f.label}</label>
                <span style={{ fontSize: 13, fontWeight: 700, color: f.color }}>{form[f.key]}</span>
              </div>
              <input type="range" min="1" max={f.max ?? 10} value={form[f.key]}
                onChange={e => setForm(p => ({ ...p, [f.key]: +e.target.value }))}
                style={{ width: "100%", accentColor: f.color }} />
            </div>
          ))}
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: "#555", display: "block", marginBottom: 6 }}>Síntoma principal</label>
            <input value={form.sintoma} onChange={e => setForm(p => ({ ...p, sintoma: e.target.value }))}
              placeholder="Ej: dolor de cuello, fatiga..." style={inputStyle} />
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: "#555", display: "block", marginBottom: 6 }}>Nota del día</label>
            <textarea value={form.nota} onChange={e => setForm(p => ({ ...p, nota: e.target.value }))}
              placeholder="¿Cómo te sentiste hoy?" rows={3} style={{ ...inputStyle, resize: "none" }} />
          </div>
          <button onClick={() => { onAdd(form); setForm(p => ({ ...p, sintoma: "", nota: "" })); }}
            style={btnStyle(C.magenta)}>
            Guardar registro ✓
          </button>
        </div>
      </Card>

      <Card>
        <SectionTitle icon="📈" title="Últimos registros" color={C.violet} />
        {registros.length === 0 ? (
          <p style={{ color: "#aaa", textAlign: "center", padding: "20px 0" }}>Aún no hay registros</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[...registros].reverse().slice(0, 5).map((r, i) => (
              <div key={i} style={{
                padding: "12px 14px", background: "#F8F9FD", borderRadius: 14,
                borderLeft: `4px solid ${C.violet}`
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "#888" }}>{r.fecha}</span>
                  {r.sintoma && <Tag label={r.sintoma} color={C.coral} />}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6 }}>
                  {[
                    { label: "Ánimo", value: r.animo, color: C.violet },
                    { label: "Energía", value: r.energia, color: C.gold },
                    { label: "Ansiedad", value: r.ansiedad, color: C.turquoise },
                    { label: "Sueño", value: r.sueño + "h", color: C.blue },
                  ].map(x => (
                    <div key={x.label} style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: x.color }}>{x.value}</div>
                      <div style={{ fontSize: 10, color: "#aaa" }}>{x.label}</div>
                    </div>
                  ))}
                </div>
                {r.nota && <p style={{ margin: "8px 0 0", fontSize: 12, color: "#666", fontStyle: "italic" }}>"{r.nota}"</p>}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function CicloPanel() {
  const [faseActual, setFaseActual] = useState(3);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <Card glow={C.lilaLight}>
        <SectionTitle icon="🌙" title="Ciclo Menstrual · Modulado por Microgynon Suave" color={C.violet} />
        <p style={{ margin: "0 0 16px", fontSize: 13, color: "#888", background: C.gold + "15", padding: "8px 14px", borderRadius: 10 }}>
          ⚠️ Tu ciclo es hormonal inducido, no natural. Las predicciones se ajustan al anticonceptivo combinado.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
          {FASES_CICLO.map((f, i) => (
            <div key={f.fase} onClick={() => setFaseActual(i)}
              style={{
                padding: "16px 14px", borderRadius: 16, cursor: "pointer", transition: "all 0.2s",
                background: i === faseActual ? f.color : "#F8F9FD",
                border: `2px solid ${i === faseActual ? f.color : "transparent"}`,
                transform: i === faseActual ? "scale(1.03)" : "scale(1)",
              }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{f.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: i === faseActual ? "#fff" : C.dark }}>{f.fase}</div>
              <div style={{ fontSize: 11, color: i === faseActual ? "#ffffffaa" : "#aaa", marginBottom: 10 }}>Días {f.dias}</div>
              {[
                { label: "Energía", val: f.energia },
                { label: "Ánimo", val: f.animo },
                { label: "Libido", val: f.libido },
              ].map(x => (
                <div key={x.label} style={{ marginBottom: 4 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, marginBottom: 2, color: i === faseActual ? "#fff" : "#888" }}>
                    <span>{x.label}</span><span>{x.val}/10</span>
                  </div>
                  <div style={{ height: 4, background: i === faseActual ? "#ffffff40" : "#E8EAF0", borderRadius: 99 }}>
                    <div style={{ width: `${x.val * 10}%`, height: "100%", background: i === faseActual ? "#fff" : f.color, borderRadius: 99 }} />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <SectionTitle icon="💡" title={`Recomendaciones · Fase ${FASES_CICLO[faseActual].fase}`} color={FASES_CICLO[faseActual].color} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {[
            [
              { icon: "🧘", text: "Movimiento suave, yoga restaurativo" },
              { icon: "🛁", text: "Prioriza el autocuidado profundo" },
              { icon: "📖", text: "Escribe emociones y reflexiona" },
            ],
            [
              { icon: "🚀", text: "Momento para proyectos y creatividad" },
              { icon: "💬", text: "Socializa y conéctate" },
              { icon: "🥗", text: "Alimentación antiinflamatoria" },
            ],
            [
              { icon: "✨", text: "Máxima energía y comunicación" },
              { icon: "❤️", text: "Intimidad y conexión emocional" },
              { icon: "🎯", text: "Toma decisiones importantes hoy" },
            ],
            [
              { icon: "🌙", text: "Introspección y descanso profundo" },
              { icon: "⚠️", text: "Mayor sensibilidad emocional esperada" },
              { icon: "🫖", text: "Reduce cafeína y carga emocional" },
            ],
          ][faseActual].map((r, i) => (
            <div key={i} style={{
              display: "flex", gap: 10, padding: "12px 14px",
              background: FASES_CICLO[faseActual].color + "10",
              borderRadius: 12, border: `1px solid ${FASES_CICLO[faseActual].color}20`
            }}>
              <span style={{ fontSize: 20 }}>{r.icon}</span>
              <span style={{ fontSize: 13, color: C.dark, lineHeight: 1.5 }}>{r.text}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function MentalPanel({ registros }) {
  const promedio = (key) => {
    if (registros.length === 0) return "—";
    return (registros.reduce((a, r) => a + (r[key] || 0), 0) / registros.length).toFixed(1);
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
      <Card glow={C.blue}>
        <SectionTitle icon="📊" title="Resumen emocional" color={C.blue} />
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {[
            { label: "Ánimo promedio", value: promedio("animo"), color: C.violet, icon: "😊" },
            { label: "Ansiedad promedio", value: promedio("ansiedad"), color: C.turquoise, icon: "😰" },
            { label: "Energía promedio", value: promedio("energia"), color: C.gold, icon: "⚡" },
          ].map(s => (
            <div key={s.label} style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "12px 16px", background: s.color + "10", borderRadius: 14
            }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ fontSize: 18 }}>{s.icon}</span>
                <span style={{ fontSize: 14, fontWeight: 600, color: C.dark }}>{s.label}</span>
              </div>
              <span style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <SectionTitle icon="🧬" title="Perfil mental" color={C.violet} />
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            { label: "Diagnóstico principal", value: "Estrés crónico + Ansiedad + Depresión", color: C.violet },
            { label: "Medicación activa", value: "Escitalopram 10mg + Melatonina 6mg", color: C.blue },
            { label: "Característica cognitiva", value: "Afantasía — sin imágenes mentales", color: C.turquoise },
            { label: "Sistema nervioso", value: "Tendencia a hiperactivación simpática", color: C.coral },
          ].map(item => (
            <div key={item.label} style={{ padding: "10px 14px", background: "#F8F9FD", borderRadius: 12 }}>
              <div style={{ fontSize: 11, color: "#aaa", marginBottom: 3 }}>{item.label}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: item.color }}>{item.value}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card style={{ gridColumn: "1/-1" }}>
        <SectionTitle icon="🫀" title="Sistema Nervioso · Teoría Polivagal" color={C.turquoise} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
          {[
            { estado: "Ventral Vagal", desc: "Seguridad, conexión, regulación", icon: "🟢", color: C.green },
            { estado: "Simpático", desc: "Lucha/huida, ansiedad, taquicardia", icon: "🟡", color: C.gold },
            { estado: "Dorsal Vagal", desc: "Congelamiento, disociación, colapso", icon: "🔴", color: C.coral },
          ].map(e => (
            <div key={e.estado} style={{
              padding: "14px 16px", borderRadius: 14,
              background: e.color + "10", border: `1px solid ${e.color}25`
            }}>
              <div style={{ fontSize: 20, marginBottom: 6 }}>{e.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.dark }}>{e.estado}</div>
              <div style={{ fontSize: 12, color: "#888", marginTop: 4 }}>{e.desc}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function MedicamentosPanel() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <Card glow={C.green}>
        <SectionTitle icon="💊" title="Medicamentos activos" color={C.green} />
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {MEDICAMENTOS_MFM.map(m => (
            <div key={m.nombre} style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "14px 16px", background: "#F8F9FD", borderRadius: 14,
              borderLeft: `4px solid ${C.green}`
            }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.dark }}>{m.nombre}</div>
                <div style={{ fontSize: 13, color: "#888", marginTop: 2 }}>{m.dosis}</div>
              </div>
              <Tag label={m.horario} color={C.green} />
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <SectionTitle icon="🌿" title="Suplementos" color={C.greenLight} />
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {SUPLEMENTOS_MFM.map(s => (
            <span key={s} style={{
              background: C.greenLight + "20", color: C.dark,
              border: `1px solid ${C.greenLight}50`,
              borderRadius: 99, padding: "6px 14px", fontSize: 13, fontWeight: 500
            }}>{s}</span>
          ))}
        </div>
      </Card>
    </div>
  );
}

function SintomasIA({ registros }) {
  const [sintoma, setSintoma] = useState("");
  const [contexto, setContexto] = useState({ intensidad: 5, inicio: "", factores_mejora: "", factores_empeoran: "" });
  const [respuesta, setRespuesta] = useState("");
  const [loading, setLoading] = useState(false);

  const ultimo = registros.length > 0 ? registros[registros.length - 1] : null;

  const analizar = useCallback(async () => {
    if (!sintoma.trim()) return;
    setLoading(true);
    setRespuesta("");

    const payload = {
      perfil: {
        nombre: "María Fernanda", edad: 30, ciudad: "Cali",
        diagnosticos: ["Hipotiroidismo", "Hipertensión Arterial", "Taquicardia Sinusal", "Estrés Crónico", "Ansiedad", "Depresión"],
        caracteristicas: ["Afantasía", "Hipermovilidad articular", "Anticonceptivo hormonal combinado"],
        medicamentos: ["Levotiroxina", "Losartán", "Escitalopram", "Melatonina", "Microgynon Suave"],
      },
      sintoma: { descripcion: sintoma, intensidad: contexto.intensidad, inicio: contexto.inicio, factores_mejora: contexto.factores_mejora, factores_empeoran: contexto.factores_empeoran },
      estado_actual: ultimo || {},
    };

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `Eres el motor de análisis de INTEGRAIA, un sistema integral de salud biopsicosocial para María Fernanda, una mujer de 30 años de Cali con diagnósticos de hipotiroidismo, hipertensión, taquicardia sinusal, estrés crónico, ansiedad y depresión. Tiene afantasía e hipermovilidad articular. Usa anticonceptivo hormonal combinado (Microgynon Suave). Responde en español con un análisis multidimensional del síntoma que incluya: 1) Factores fisiológicos probables, 2) Factores hormonales/ciclo, 3) Factores emocionales/sistema nervioso, 4) Interpretación integrativa (opcional), 5) Nivel de confianza, 6) Recomendaciones prácticas, 7) Señales de alerta. Distingue siempre evidencia científica de modelo interpretativo. No diagnosticas oficialmente. Formato: claro, empático, en puntos.`,
          messages: [{ role: "user", content: `Analiza este síntoma con toda mi información: ${JSON.stringify(payload)}` }]
        })
      });
      const data = await res.json();
      setRespuesta(data.content?.[0]?.text || "Error al procesar. Por favor intenta de nuevo.");
    } catch {
      setRespuesta("Error de conexión. Revisa tu conexión e intenta de nuevo.");
    }
    setLoading(false);
  }, [sintoma, contexto, ultimo]);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
      <Card glow={C.turquoise}>
        <SectionTitle icon="🔍" title="Explorar síntoma con IA" color={C.turquoise} />
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={labelStyle}>¿Qué síntoma quieres explorar?</label>
            <input value={sintoma} onChange={e => setSintoma(e.target.value)}
              placeholder="Ej: dolor cervical, fatiga, palpitaciones..." style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Intensidad: {contexto.intensidad}/10</label>
            <input type="range" min="1" max="10" value={contexto.intensidad}
              onChange={e => setContexto(p => ({ ...p, intensidad: +e.target.value }))}
              style={{ width: "100%", accentColor: C.turquoise }} />
          </div>
          <div>
            <label style={labelStyle}>¿Cuándo empezó?</label>
            <input value={contexto.inicio} onChange={e => setContexto(p => ({ ...p, inicio: e.target.value }))}
              placeholder="Ej: hace 3 días, esta mañana..." style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>¿Qué lo mejora?</label>
            <input value={contexto.factores_mejora} onChange={e => setContexto(p => ({ ...p, factores_mejora: e.target.value }))}
              placeholder="Ej: descanso, calor, movimiento..." style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>¿Qué lo empeora?</label>
            <input value={contexto.factores_empeoran} onChange={e => setContexto(p => ({ ...p, factores_empeoran: e.target.value }))}
              placeholder="Ej: estrés, pantallas, frío..." style={inputStyle} />
          </div>
          <button onClick={analizar} disabled={loading || !sintoma.trim()} style={btnStyle(C.turquoise, loading)}>
            {loading ? "Analizando con IA..." : "Analizar con INTEGRAIA ✦"}
          </button>
        </div>
      </Card>

      <Card>
        <SectionTitle icon="🤖" title="Análisis INTEGRAIA" color={C.violet} />
        {!respuesta && !loading && (
          <div style={{ textAlign: "center", padding: "40px 20px", color: "#aaa" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🧠</div>
            <p style={{ fontSize: 14 }}>Describe tu síntoma y la IA lo analizará con tu perfil completo</p>
          </div>
        )}
        {loading && (
          <div style={{ textAlign: "center", padding: "40px 20px" }}>
            <div style={{ fontSize: 40, marginBottom: 12, animation: "spin 1s linear infinite" }}>✦</div>
            <p style={{ fontSize: 14, color: C.turquoise }}>INTEGRAIA está analizando...</p>
          </div>
        )}
        {respuesta && (
          <div style={{
            fontSize: 13, lineHeight: 1.8, color: "#333",
            maxHeight: 480, overflowY: "auto",
            whiteSpace: "pre-wrap", padding: "4px 0"
          }}>
            {respuesta}
          </div>
        )}
      </Card>

      <div style={{ gridColumn: "1/-1", padding: "10px 16px", background: C.gold + "15", borderRadius: 14, fontSize: 12, color: "#664c00" }}>
        ⚖️ <strong>INTEGRAIA es orientativo.</strong> No reemplaza evaluación médica ni realiza diagnósticos oficiales. Ante síntomas persistentes o importantes, consulta siempre con un profesional de salud.
      </div>
    </div>
  );
}

function DiarioPanel() {
  const [entrada, setEntrada] = useState({ fecha: new Date().toISOString().split("T")[0], texto: "", tipo: "reflexion", emocion: "neutral" });
  const [entradas, setEntradas] = useState([]);

  const tipos = ["reflexion", "sueño_onirico", "pensamiento", "emocion", "evento"];
  const emociones = ["alegría", "calma", "tristeza", "ansiedad", "gratitud", "enojo", "neutral"];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
      <Card glow={C.gold}>
        <SectionTitle icon="✍️" title="Nueva entrada" color={C.gold} />
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {tipos.map(t => (
              <button key={t} onClick={() => setEntrada(p => ({ ...p, tipo: t }))}
                style={{
                  padding: "6px 12px", borderRadius: 99, fontSize: 12, fontWeight: 600, cursor: "pointer",
                  background: entrada.tipo === t ? C.gold : C.gold + "15",
                  color: entrada.tipo === t ? "#fff" : C.dark, border: "none"
                }}>
                {t.replace("_", " ")}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {emociones.map(e => (
              <button key={e} onClick={() => setEntrada(p => ({ ...p, emocion: e }))}
                style={{
                  padding: "5px 10px", borderRadius: 99, fontSize: 11, cursor: "pointer",
                  background: entrada.emocion === e ? C.violet + "25" : "#F0F1F8",
                  color: entrada.emocion === e ? C.violet : "#888",
                  border: `1px solid ${entrada.emocion === e ? C.violet + "40" : "transparent"}`, fontWeight: 600
                }}>
                {e}
              </button>
            ))}
          </div>
          <textarea value={entrada.texto} onChange={e => setEntrada(p => ({ ...p, texto: e.target.value }))}
            placeholder="Escribe libremente aquí... tus pensamientos, sueños, emociones, lo que sientes..."
            rows={8} style={{ ...inputStyle, resize: "none", lineHeight: 1.6 }} />
          <button onClick={() => {
            if (!entrada.texto.trim()) return;
            setEntradas(p => [...p, { ...entrada, id: Date.now() }]);
            setEntrada(p => ({ ...p, texto: "" }));
          }} style={btnStyle(C.gold)}>
            Guardar entrada ✓
          </button>
        </div>
      </Card>

      <Card>
        <SectionTitle icon="📚" title="Mi diario" color={C.violet} />
        {entradas.length === 0 ? (
          <div style={{ textAlign: "center", padding: "30px 0", color: "#aaa" }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>📖</div>
            <p style={{ fontSize: 14 }}>Tu diario está vacío. Empieza a escribir hoy.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12, maxHeight: 480, overflowY: "auto" }}>
            {[...entradas].reverse().map(e => (
              <div key={e.id} style={{
                padding: "14px 16px", background: "#F8F9FD", borderRadius: 14,
                borderLeft: `4px solid ${C.gold}`
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontSize: 11, color: "#aaa" }}>{e.fecha}</span>
                  <div style={{ display: "flex", gap: 6 }}>
                    <Tag label={e.tipo.replace("_", " ")} color={C.gold} />
                    <Tag label={e.emocion} color={C.violet} />
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: 13, color: "#444", lineHeight: 1.6 }}>{e.texto}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function RelacionesPanel() {
  const personas = [
    { nombre: "Familia cercana", tipo: "familia", energia: 7, icono: "👨‍👩‍👧", color: C.coral },
    { nombre: "Amigos íntimos", tipo: "amistad", energia: 8, icono: "👯", color: C.blue },
    { nombre: "Pareja / amor", tipo: "romántica", energia: 6, icono: "❤️", color: C.magenta },
    { nombre: "Compañeros", tipo: "trabajo", energia: 5, icono: "💼", color: C.green },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 14 }}>
        {personas.map(p => (
          <Card key={p.nombre} glow={p.color}>
            <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
              <div style={{
                width: 48, height: 48, borderRadius: 14, background: p.color + "20",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0
              }}>{p.icono}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.dark }}>{p.nombre}</div>
                <Tag label={p.tipo} color={p.color} />
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: 11, color: "#aaa", marginBottom: 4 }}>Energía que aporta</div>
                  <ScaleBar value={p.energia} color={p.color} />
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <SectionTitle icon="⚖️" title="Balance social · Alertas INTEGRAIA" color={C.turquoise} />
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            { msg: "Llevas varios días sin socializar con amigos. Considera hacer una llamada o salida.", icon: "💬", color: C.blue },
            { msg: "Tu nivel de carga emocional relacional está elevado. Establece límites saludables.", icon: "⚠️", color: C.gold },
            { msg: "La conexión íntima y sexual puede estar influenciada por tu fase lútea actual.", icon: "🌙", color: C.violet },
          ].map((a, i) => (
            <div key={i} style={{
              display: "flex", gap: 12, padding: "12px 14px",
              background: a.color + "10", borderRadius: 12, border: `1px solid ${a.color}20`
            }}>
              <span style={{ fontSize: 20 }}>{a.icon}</span>
              <span style={{ fontSize: 13, color: C.dark, lineHeight: 1.5 }}>{a.msg}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <SectionTitle icon="❤️‍🔥" title="Sexualidad y libido" color={C.magenta} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
          {[
            { label: "Libido actual", value: "Moderado", icon: "🌸", color: C.magenta },
            { label: "Influencia ciclo", value: "Fase lútea", icon: "🌙", color: C.violet },
            { label: "Sistema nervioso", value: "Hiperactivado", icon: "⚡", color: C.gold },
          ].map(item => (
            <div key={item.label} style={{
              padding: "14px", background: item.color + "10",
              borderRadius: 12, border: `1px solid ${item.color}20`, textAlign: "center"
            }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{item.icon}</div>
              <div style={{ fontSize: 11, color: "#aaa", marginBottom: 4 }}>{item.label}</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: item.color }}>{item.value}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function EvolucionPanel({ registros }) {
  const logros = [
    { titulo: "Primera semana completa", desc: "Completaste 7 días de registro diario", icono: "🥇", color: C.gold, desbloqueado: registros.length >= 7 },
    { titulo: "Exploración consciente", desc: "Analizaste un síntoma con IA", icono: "🔬", color: C.turquoise, desbloqueado: false },
    { titulo: "Autoconocimiento profundo", desc: "Escribiste 10 entradas en tu diario", icono: "📖", color: C.violet, desbloqueado: false },
    { titulo: "Constancia emocional", desc: "30 días de seguimiento continuo", icono: "🌱", color: C.green, desbloqueado: false },
    { titulo: "Guerrera interior", desc: "Reconociste y nombraste una herida emocional", icono: "💜", color: C.magenta, desbloqueado: false },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <Card glow={C.green}>
        <SectionTitle icon="🌱" title="Tu evolución · Logros y medallas" color={C.green} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12 }}>
          {logros.map(l => (
            <div key={l.titulo} style={{
              padding: "16px", borderRadius: 14,
              background: l.desbloqueado ? l.color + "15" : "#F0F1F8",
              border: `2px solid ${l.desbloqueado ? l.color : "#E0E2EC"}`,
              opacity: l.desbloqueado ? 1 : 0.6
            }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{l.icono}</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: l.desbloqueado ? l.color : "#aaa" }}>{l.titulo}</div>
              <div style={{ fontSize: 12, color: "#888", marginTop: 4 }}>{l.desc}</div>
              {!l.desbloqueado && <Tag label="Pendiente" color="#aaa" />}
              {l.desbloqueado && <Tag label="¡Desbloqueado!" color={l.color} />}
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <SectionTitle icon="📈" title="Progreso actual" color={C.violet} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
          {[
            { label: "Días registrados", value: registros.length, color: C.violet, icon: "📅" },
            { label: "Síntomas explorados", value: 0, color: C.turquoise, icon: "🔍" },
            { label: "Entradas diario", value: 0, color: C.gold, icon: "📖" },
          ].map(s => (
            <div key={s.label} style={{
              textAlign: "center", padding: "16px", background: s.color + "10",
              borderRadius: 14, border: `1px solid ${s.color}20`
            }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{s.icon}</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 12, color: "#888" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <SectionTitle icon="💫" title="Heridas emocionales · Proceso de sanación" color={C.magenta} />
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            { herida: "Abandono", nivel: 60, color: C.coral },
            { herida: "Rechazo", nivel: 45, color: C.magenta },
            { herida: "Injusticia", nivel: 30, color: C.gold },
            { herida: "Traición", nivel: 50, color: C.violet },
          ].map(h => (
            <div key={h.herida}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                <span style={{ fontWeight: 600, color: C.dark }}>{h.herida}</span>
                <span style={{ color: "#aaa" }}>Sanando {h.nivel}%</span>
              </div>
              <div style={{ height: 8, background: "#E8EAF0", borderRadius: 99, overflow: "hidden" }}>
                <div style={{ width: `${h.nivel}%`, height: "100%", background: `linear-gradient(90deg, ${h.color}60, ${h.color})`, borderRadius: 99 }} />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── SHARED STYLES ─────────────────────────────────────────────────────────
const inputStyle = {
  width: "100%", padding: "10px 14px", borderRadius: 12,
  border: "1.5px solid #E0E2EC", fontSize: 14, outline: "none",
  fontFamily: "inherit", background: "#FAFBFF", boxSizing: "border-box",
  color: C.dark
};
const labelStyle = { fontSize: 13, fontWeight: 600, color: "#555", display: "block", marginBottom: 6 };
const btnStyle = (color, disabled = false) => ({
  padding: "12px 20px", borderRadius: 14, border: "none", cursor: disabled ? "not-allowed" : "pointer",
  background: disabled ? "#E0E2EC" : `linear-gradient(135deg, ${color}, ${color}cc)`,
  color: disabled ? "#aaa" : "#fff", fontWeight: 700, fontSize: 14, fontFamily: "inherit",
  boxShadow: disabled ? "none" : `0 4px 16px ${color}40`, transition: "all 0.2s"
});

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function INTEGRAIA() {
  const [activeModule, setActiveModule] = useState("dashboard");
  const [registros, setRegistros] = useState([
    { fecha: "2026-02-22", animo: 7, ansiedad: 3, energia: 7, sueño: 7.5, sintoma: "", nota: "Día tranquilo, productiva" },
    { fecha: "2026-02-23", animo: 4, ansiedad: 7, energia: 3, sueño: 6.2, sintoma: "Estrés", nota: "Mucho estrés laboral" },
    { fecha: "2026-02-24", animo: 6, ansiedad: 4, energia: 6, sueño: 6.8, sintoma: "Cansancio", nota: "" },
  ]);

  const handleAddRegistro = (r) => setRegistros(p => [...p, r]);

  const activeModuleData = MODULES.find(m => m.id === activeModule);

  // Exponer setActiveModule globalmente para acceso desde Dashboard
  useEffect(() => {
    window.setActiveModule = setActiveModule;
    return () => { window.setActiveModule = undefined; };
  }, [setActiveModule]);
  const renderPanel = () => {
    switch (activeModule) {
      case "dashboard": return <Dashboard registros={registros} />;
      case "biometria": return <BiometriaPanel registros={registros} onAdd={handleAddRegistro} />;
      case "ciclo": return <CicloPanel />;
      case "mental": return <MentalPanel registros={registros} />;
      case "medicamentos": return <MedicamentosPanel />;
      case "sintomas": return <SintomasIA registros={registros} />;
      case "diario": return <DiarioPanel />;
      case "relaciones": return <RelacionesPanel />;
      case "suenos": return <SuenosPanel />;
      case "evolucion": return <EvolucionPanel registros={registros} />;
      default: return null;
    }
  };

  return (
    <div style={{ display: "flex", width: "100vw", height: "100vh", minHeight: "100dvh", minWidth: "100dvw", fontFamily: "'Georgia', 'Segoe UI', sans-serif", background: C.bg, overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        html, body, #root {
          width: 100vw;
          height: 100vh;
          min-width: 100dvw;
          min-height: 100dvh;
          margin: 0;
          padding: 0;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          background: #F5F7FA;
        }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #D0D2E0; border-radius: 3px; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>

      {/* SIDEBAR */}
      <div style={{
        width: 220, background: "#fff", borderRight: "1px solid #ECEDF5",
        display: "flex", flexDirection: "column", flexShrink: 0, overflow: "hidden"
      }}>
        {/* Logo */}
        <div style={{
          padding: "24px 20px 20px", borderBottom: "1px solid #ECEDF5",
          background: `linear-gradient(135deg, ${C.violet}10, ${C.magenta}05)`
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 12, flexShrink: 0,
              background: `linear-gradient(135deg, ${C.violet}, ${C.magenta})`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18, color: "#fff"
            }}>✦</div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: C.dark, letterSpacing: -0.5 }}>INTEGRAIA</div>
              <div style={{ fontSize: 10, color: "#aaa", fontWeight: 500 }}>Tu gemelo digital</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, overflowY: "auto", padding: "12px 10px" }}>
          {MODULES.map(m => {
            const active = activeModule === m.id;
            return (
              <button key={m.id} onClick={() => setActiveModule(m.id)}
                style={{
                  width: "100%", display: "flex", alignItems: "center", gap: 10,
                  padding: "10px 12px", borderRadius: 12, border: "none", cursor: "pointer",
                  background: active ? m.color + "15" : "transparent",
                  marginBottom: 2, transition: "all 0.15s"
                }}>
                <span style={{ fontSize: 18, width: 24, textAlign: "center" }}>{m.icon}</span>
                <span style={{ fontSize: 13, fontWeight: active ? 700 : 500, color: active ? m.color : "#666" }}>
                  {m.label}
                </span>
                {active && <div style={{ marginLeft: "auto", width: 6, height: 6, borderRadius: "50%", background: m.color }} />}
              </button>
            );
          })}
        </nav>

        {/* User */}
        <div style={{ padding: "14px 16px", borderTop: "1px solid #ECEDF5" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
              background: `linear-gradient(135deg, ${C.magenta}, ${C.violet})`,
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontSize: 14, fontWeight: 700
            }}>M</div>
            <div style={{ overflow: "hidden" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.dark, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>María Fernanda</div>
              <div style={{ fontSize: 10, color: "#aaa" }}>30 años · Cali</div>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN */}
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <div style={{
          padding: "18px 28px", background: "#fff", borderBottom: "1px solid #ECEDF5",
          display: "flex", alignItems: "center", gap: 12, position: "sticky", top: 0, zIndex: 10
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: 10,
            background: activeModuleData?.color + "20",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16
          }}>{activeModuleData?.icon}</div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: C.dark }}>
            {activeModuleData?.label}
          </h1>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
            <Tag label="🌱 Sistema activo" color={C.green} />
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: "24px 28px", flex: 1 }}>
          {renderPanel()}
        </div>
      </div>
    </div>
  );
}

function SuenosPanel() {
  const [sueño, setSueño] = useState({ texto: "", emociones: [], simbolos: "" });
  const [suenos, setSuenos] = useState([]);
  const emociones = ["Miedo", "Alegría", "Ansiedad", "Paz", "Confusión", "Amor", "Tristeza", "Poder"];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
      <Card glow={C.sky}>
        <SectionTitle icon="☁️" title="Registrar sueño" color={C.sky} />
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={labelStyle}>¿Qué soñaste?</label>
            <textarea value={sueño.texto} onChange={e => setSueño(p => ({ ...p, texto: e.target.value }))}
              placeholder="Describe tu sueño con todos los detalles que recuerdes..."
              rows={6} style={{ ...inputStyle, resize: "none", lineHeight: 1.6 }} />
          </div>
          <div>
            <label style={labelStyle}>Emociones en el sueño</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {emociones.map(e => {
                const sel = sueño.emociones.includes(e);
                return (
                  <button key={e} onClick={() => setSueño(p => ({
                    ...p, emociones: sel ? p.emociones.filter(x => x !== e) : [...p.emociones, e]
                  }))} style={{
                    padding: "5px 12px", borderRadius: 99, fontSize: 12, cursor: "pointer",
                    background: sel ? C.sky + "40" : "#F0F1F8", color: sel ? C.dark : "#888",
                    border: `1px solid ${sel ? C.sky : "transparent"}`, fontWeight: 600
                  }}>{e}</button>
                );
              })}
            </div>
          </div>
          <div>
            <label style={labelStyle}>Símbolos o imágenes destacadas</label>
            <input value={sueño.simbolos} onChange={e => setSueño(p => ({ ...p, simbolos: e.target.value }))}
              placeholder="Ej: agua, casa, animales, personas..." style={inputStyle} />
          </div>
          <button onClick={() => {
            if (!sueño.texto.trim()) return;
            setSuenos(p => [...p, { ...sueño, id: Date.now(), fecha: new Date().toLocaleDateString("es-CO") }]);
            setSueño({ texto: "", emociones: [], simbolos: "" });
          }} style={btnStyle(C.sky)}>
            Guardar sueño ☁️
          </button>
        </div>
      </Card>

      <Card>
        <SectionTitle icon="🗂️" title="Archivo de sueños" color={C.violet} />
        {suenos.length === 0 ? (
          <div style={{ textAlign: "center", padding: "30px 0", color: "#aaa" }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>☁️</div>
            <p style={{ fontSize: 14 }}>Aún no has registrado sueños</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[...suenos].reverse().map(s => (
              <div key={s.id} style={{ padding: "14px", background: "#F8F9FD", borderRadius: 14, borderLeft: `4px solid ${C.sky}` }}>
                <div style={{ fontSize: 11, color: "#aaa", marginBottom: 6 }}>{s.fecha}</div>
                <p style={{ margin: "0 0 8px", fontSize: 13, color: "#444", lineHeight: 1.6 }}>{s.texto.slice(0, 120)}{s.texto.length > 120 ? "..." : ""}</p>
                {s.emociones.length > 0 && (
                  <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                    {s.emociones.map(e => <Tag key={e} label={e} color={C.sky} />)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
