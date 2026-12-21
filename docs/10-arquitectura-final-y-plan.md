# 10. Arquitectura final y plan de implementación

## 10.1 Principio
La arquitectura del MVP no se rehace: se **añaden piezas alrededor del núcleo actual** (React + Supabase con RLS + Vercel). Todo lo marcado *nuevo* no existe todavía.

## 10.2 Arquitectura objetivo
```mermaid
flowchart LR
  subgraph Cliente
    PWA[PWA React<br/>actual]
    NAT[App iOS / Android<br/>Capacitor · nuevo]
    PUSH[Notificaciones push · nuevo]
  end
  subgraph Supabase
    AUTH[Auth<br/>+ Google / Apple · nuevo]
    DB[(PostgreSQL + RLS)]
    RT[Realtime · nuevo]
    CRON[Cron · nuevo<br/>recurrentes y recordatorios]
    EF[Edge Functions · nuevo<br/>lógica de servidor]
    ST[Storage<br/>fotos y tickets]
  end
  subgraph Externos
    IA[IA de lectura de tickets · nuevo]
    PAY[Bizum / Redsys · nuevo]
    STR[Stripe · Premium · nuevo]
    OBS[Sentry · nuevo]
  end
  PWA & NAT --> AUTH & DB & RT
  EF --> IA & PAY & STR
  PWA & NAT --> EF
  CRON --> EF --> PUSH
  PWA & NAT -.errores.-> OBS
```

| Pieza nueva | Para qué | Por qué así |
|---|---|---|
| Edge Functions | Pagos, IA y envío de notificaciones | Las claves secretas quedan en el servidor, nunca en el móvil |
| Realtime | Ver los saldos cambiar al instante en todos los móviles | Viene incluido en Supabase |
| Cron | Gastos recurrentes (alquiler) y recordatorios semanales | Sin servidor propio |
| App nativa (Capacitor) | Presencia en App Store / Google Play y push en iOS | Reutiliza el mismo código React |
| Login Google / Apple | Entrar sin contraseña | Menos fricción en el registro |
| IA de tickets | Foto del ticket → gasto apuntado | Diferenciador frente a la competencia |
| Bizum / Stripe | Saldar deudas y cobrar el plan Premium | Cierra el ciclo sin salir de la app |
| Sentry + copias PITR | Detectar errores en producción y recuperar datos | Necesario al tener usuarios reales |
| Entorno de staging | Probar antes de producción | Separar datos reales de pruebas |

## 10.3 Plan de implementación 2027
Metodología: la misma que en el MVP (modelo en V, CI/CD y desarrollo con IA revisado por el equipo), en **sprints de 2 semanas**. Las fechas son orientativas.

| Fase | Periodo | Entregas | Hito |
|---|---|---|---|
| 1 · Base sólida | Ene–Mar | Staging, Sentry, copias, gastos recurrentes, notificaciones push | **v1.0 pública** |
| 2 · IA y Premium | Abr–Jun | Escaneo de tickets, repartos por %, saldos en tiempo real, cobro con Stripe | **Lanzamiento Premium** |
| 3 · Pagos y móvil | Jul–Sep | Bizum desde "Para quedar en paz", login Google/Apple, apps iOS y Android | **Apps en las tiendas** |
| 4 · B2B | Oct–Dic | Panel para residencias, multi-piso, exportación contable, contrato RGPD (DPA) | **Primer cliente B2B** |

```mermaid
gantt
  dateFormat YYYY-MM-DD
  title Plan 2027
  section Fase 1
  Staging, Sentry y copias      :2027-01-04, 4w
  Gastos recurrentes y push     :6w
  section Fase 2
  Escaneo de tickets con IA     :2027-04-05, 6w
  Repartos % y Realtime         :4w
  Premium (Stripe)              :2w
  section Fase 3
  Bizum                         :2027-07-05, 6w
  Login social y apps nativas   :6w
  section Fase 4
  Panel B2B y exportación       :2027-10-04, 8w
  RGPD y primer cliente         :4w
```

## 10.4 Métricas de éxito
| Métrica | Objetivo fin de 2027 (orientativo) |
|---|---|
| Pisos activos al mes | 1.000 |
| Conversión a Premium | 5 % |
| Clientes B2B | 1–3 residencias |
| Errores en producción | < 1 % de sesiones con error (Sentry) |

## 10.5 Riesgos del plan
| Riesgo | Mitigación |
|---|---|
| Integración con Bizum compleja o costosa | Empezar con enlace de pago y pasarela (Redsys) antes que integración directa |
| Coste de IA por ticket | Solo en Premium; límite mensual por piso |
| Dependencia de Supabase | PostgreSQL estándar: el esquema es migrable |
| Normativa de pagos (PSD2) | No custodiar dinero: la app inicia el pago, el banco lo ejecuta |
