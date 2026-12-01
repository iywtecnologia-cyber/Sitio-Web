import React, { useEffect, useState } from 'react';
import { propsVideo } from '../videos';
import { irA } from '../rutas';
import { consultarPor } from '../consulta';
import { 
  Activity,
  CheckCircle2, 
  AlertCircle, 
  Cpu, 
  Search,
  ShieldCheck,
  Sparkles, 
  ArrowRight,
  Clock,
  ExternalLink
} from 'lucide-react';

export interface ProjectStep {
  numero: string;
  titulo: string;
  descripcion: string;
  icon: React.ElementType;
  badgeClass: string;
  cardClass: string;
}

export interface ProjectCase {
  id: string;
  category: string;
  title: string;
  highlightNumber: string;
  highlightText: string;
  icon: React.ElementType;
  badgeColor: string;
  demoUrl?: string;
  pasos: ProjectStep[];
  // Video demo con datos ficticios (public/proyectos)
  video?: { src: string; poster: string };
}

export const PROJECTS_DATA: ProjectCase[] = [
  // Hoy no hay casos publicados acá: los sistemas se muestran funcionando en Productos.
];

// Sin casos publicados: la sección lleva a los sistemas que se muestran funcionando en Productos.
const SISTEMAS = [
  { id: 'mostrador-demo', titulo: 'Mostrador', linea: 'Chatbot con IA que atiende a tus clientes 24/7.' },
  { id: 'punto-de-venta-demo', titulo: 'Punto de venta', linea: 'Caja, ventas, stock y reportes de cada sucursal.' },
  { id: 'gestion-comercial-demo', titulo: 'Gestión comercial', linea: 'Caja, ventas, productos, cuentas corrientes y reportes.' },
  { id: 'reservas-canchas-demo', titulo: 'Reservas de canchas', linea: 'Tus clientes eligen horario y reservan solos.' },
  { id: 'catalogo-aberturas-demo', titulo: 'Catálogo de aberturas', linea: 'Fotos, medidas, stock y consultas por WhatsApp.' },
];

const SistemasEnProductos: React.FC = () => (
  <section id="proyectos" className="py-5 sm:py-6 bg-transparent border-t border-slate-800/50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-[11px] font-mono text-cyan-400 mb-1.5">
        <Sparkles className="w-3.5 h-3.5" />
        <span>Proyectos</span>
      </div>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
        Lo que <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-violet-400 bg-clip-text text-transparent">ya hicimos</span>
      </h1>
      <p className="mt-1.5 text-sm sm:text-base text-slate-300 leading-snug max-w-3xl">Sistemas reales que reemplazan planillas y tareas a mano. Tocá uno y miralo funcionando.</p>
      <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SISTEMAS.map((x) => (
          <li key={x.id}>
            <button type="button" onClick={() => irA(x.id, true, 'center')} className="w-full h-full text-left rounded-2xl border border-slate-800 bg-slate-900/70 p-5 hover:border-cyan-400/60 cursor-pointer">
              <span className="block text-lg font-bold text-white">{x.titulo}</span>
              <span className="mt-1 block text-sm text-slate-400">{x.linea}</span>
              <span className="mt-3 inline-block text-sm font-semibold text-cyan-300">Ver el video →</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export const PortfolioSection: React.FC = () => {
  const [verPasos, setVerPasos] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(PROJECTS_DATA[0]?.id ?? '');

  // El menú de arriba puede elegir un proyecto directamente.
  useEffect(() => {
    const onSeleccionar = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (PROJECTS_DATA.some((p) => p.id === id)) setSelectedProjectId(id);
    };
    window.addEventListener('seleccionar-proyecto', onSeleccionar);
    return () => window.removeEventListener('seleccionar-proyecto', onSeleccionar);
  }, []);

  if (!PROJECTS_DATA.length) return <SistemasEnProductos />;
  const activeProject = PROJECTS_DATA.find(p => p.id === selectedProjectId) || PROJECTS_DATA[0];
  const ActiveIcon = activeProject.icon;


  return (
    <section id="proyectos" className="py-5 sm:py-6 bg-transparent border-t border-slate-800/50 relative overflow-hidden">
      {/* Luces sutiles de fondo */}
      <div className="absolute top-1/4 -right-10 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-violet-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Cabecera */}
        <div className="max-w-full lg:max-w-6xl mb-4">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-[11px] font-mono text-cyan-400 mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Proyectos</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
            Lo que{' '}
            <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-violet-400 bg-clip-text text-transparent">
              ya hicimos
            </span>
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-300 leading-snug max-w-3xl">
            Sistemas reales que reemplazan planillas y tareas a mano. Miralos funcionando.
          </p>
        </div>

        {/* Selector de Proyectos (Si hay más de uno) */}
        {PROJECTS_DATA.length > 1 && (
          <div className="flex flex-wrap items-center gap-2.5 mb-3" role="group" aria-label="Elegí un proyecto">
            {PROJECTS_DATA.map((p) => {
              const Icon = p.icon;
              const isSelected = p.id === selectedProjectId;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedProjectId(p.id)}
                  aria-pressed={isSelected}
                  className={`inline-flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm font-semibold transition-colors duration-200 whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-cyan-500/15 border-cyan-500/60 text-cyan-200'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:text-white hover:border-slate-600'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-cyan-300' : 'text-slate-400'}`} />
                  <span>{p.category}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Tarjeta Detallada del Proyecto */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-slate-950 border border-slate-800 shadow-2xl backdrop-blur-md">
          
          {/* Header del Caso */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
            <div className="flex items-start gap-4">
              <div className="hidden sm:flex w-11 h-11 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
                <ActiveIcon className="w-7 h-7" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className={`text-xs sm:text-[10px] font-mono uppercase px-2.5 py-0.5 rounded border tracking-wider ${activeProject.badgeColor}`}>
                    {activeProject.category}
                  </span>
                  {activeProject.demoUrl && (
                    <a
                      href={activeProject.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1 max-sm:py-2 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-xs font-mono text-emerald-300 hover:bg-emerald-500/20 hover:border-emerald-400 transition-all group"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Probar sistema online</span>
                      <ExternalLink className="w-3.5 h-3.5 text-emerald-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </a>
                  )}
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug lg:whitespace-nowrap">
                  {activeProject.title}
                </h3>
              </div>
            </div>

            {/* Lo que resuelve, en una línea simple (antes era una cajita que se veía mal) */}
            <p className="flex items-start gap-1.5 text-sm text-slate-300 lg:max-w-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
              <span><b className="text-white">{activeProject.highlightNumber}:</b> {activeProject.highlightText}</span>
            </p>
          </div>

          {/* Video demo con datos ficticios */}
          {activeProject.video && (
            <figure className="mt-3">
              <video
                key={activeProject.video.src}
                src={activeProject.video.src}
                poster={activeProject.video.poster}
                {...propsVideo}
                className="w-full max-w-[calc(56vh*1.6)] mx-auto block aspect-[16/10] rounded-2xl border border-slate-700/80 bg-slate-950 shadow-2xl shadow-cyan-500/10"
              >
                Tu navegador no puede reproducir el video.
              </video>
              <figcaption className="mt-2 text-center text-xs sm:text-[11px] text-slate-500">Recorrido del sistema con datos ficticios.</figcaption>
            </figure>
          )}

          {/* Los 5 Pasos del Caso de Estudio: se abren solo si interesan */}
          <button
            type="button"
            onClick={() => setVerPasos((v) => !v)}
            aria-expanded={verPasos}
            className="mt-6 w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950/70 border border-slate-700 text-sm font-semibold text-cyan-300 hover:border-cyan-500/50 cursor-pointer"
          >
            {verPasos ? 'Ocultar cómo lo resolvimos' : `Ver cómo lo resolvimos (${activeProject.pasos.length} pasos)`}
          </button>
          {verPasos && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
            {activeProject.pasos.map((paso) => {
              const PasoIcon = paso.icon;
              return (
                <div
                  key={paso.numero}
                  className={`p-6 rounded-2xl border flex flex-col justify-between transition-colors ${paso.cardClass} ${
                    paso.numero === '5' ? 'md:col-span-2 lg:col-span-2' : ''
                  }`}
                >
                  <div>
                    <div className={`flex items-center gap-2 text-xs font-mono mb-3 ${paso.badgeClass}`}>
                      <PasoIcon className="w-4 h-4 shrink-0" />
                      <span className="font-bold uppercase tracking-wider">
                        {paso.numero}. {paso.titulo}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {paso.descripcion}
                    </p>

                    {paso.numero === '5' && activeProject.demoUrl && (
                      <div className="mt-4 pt-3 border-t border-emerald-500/20 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs text-emerald-300/80">Disponible en vivo:</span>
                        <a
                          href={activeProject.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 hover:text-emerald-200 underline underline-offset-4 group"
                        >
                          <span>Abrir sistema en el navegador</span>
                          <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          )}

          {/* Footer del Caso: Botones de demo en vivo y consulta */}
          <div className="mt-8 pt-6 border-t border-slate-800/80 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
              <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>Desarrollado y probado bajo altos estándares de estabilidad y rapidez</span>
            </div>

            <button
              onClick={() => consultarPor(`proyecto-${activeProject.id}`)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400/10 hover:bg-cyan-400/20 border border-cyan-400/30 text-cyan-300 text-xs font-bold hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer group"
            >
              <span>Consultar por una solución como esta</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform translate-y-[2px]" />
            </button>
          </div>

        </div>

      </div>
    </section>
  );
};
