# 4. Arquitectura lógica

## 4.1 Vista de componentes
```mermaid
flowchart TB
  subgraph Cliente["Cliente (navegador móvil)"]
    UI[Capa de presentación<br/>React: Login, Home, Flat]
    LOG[Lógica de dominio<br/>balances.js]
    SDK[Cliente de datos<br/>supabase-js]
    UI --> LOG
    UI --> SDK
  end
  subgraph Servicios["Backend como servicio (Supabase)"]
    AUTH[Servicio de autenticación]
    API[API REST autogenerada]
    RPC[Funciones de BD<br/>join_flat, is_member]
    DB[(PostgreSQL<br/>+ Row Level Security)]
    API --> DB
    RPC --> DB
    AUTH --> DB
  end
  SDK -- JWT de sesión --> AUTH
  SDK -- consultas con JWT --> API
  SDK -- rpc --> RPC
```

| Componente | Responsabilidad |
|---|---|
| Presentación (React) | Pantallas, navegación por pestañas, formularios y validación básica |
| Lógica de dominio (`balances.js`) | Cálculo de saldos, liquidación mínima, rotación de tareas, códigos de invitación. Funciones puras sin dependencias |
| Cliente de datos | Llamadas a la API con el token del usuario |
| Autenticación | Registro, login y emisión de JWT |
| API REST | CRUD de pisos, miembros, gastos y tareas |
| Funciones de BD | `join_flat` (unirse por código sin exponer la tabla de pisos) e `is_member` (comprobación de pertenencia) |
| Políticas RLS | Autorización a nivel de fila: cada consulta solo devuelve datos de pisos del usuario |

**Decisión clave:** el cálculo de saldos se hace en el cliente a partir de los gastos. Para el volumen de un piso (decenas de gastos al mes) es instantáneo y mantiene la lógica testeable de forma aislada.

## 4.2 Modelo de dominio
```mermaid
erDiagram
  USER ||--o{ MEMBER : "es"
  FLAT ||--|{ MEMBER : "tiene"
  FLAT ||--o{ EXPENSE : "registra"
  FLAT ||--o{ CHORE : "organiza"
  MEMBER ||--o{ EXPENSE : "paga"
  FLAT {
    uuid id
    text name
    text invite_code
  }
  MEMBER {
    uuid id
    text display_name
  }
  EXPENSE {
    uuid id
    text description
    numeric amount
    uuid[] split_between
  }
  CHORE {
    uuid id
    text title
    int done_week
  }
```

## 4.3 Procesos de negocio y flujos de datos

### Unirse a un piso
```mermaid
sequenceDiagram
  actor U as Usuario
  participant App as App React
  participant S as Supabase
  U->>App: Introduce código y nombre
  App->>S: rpc join_flat(code, name) + JWT
  S->>S: Busca piso por código
  alt código válido
    S->>S: Inserta miembro (user = auth.uid())
    S-->>App: id del piso
    App-->>U: Abre el piso
  else código inválido
    S-->>App: error "Código no válido"
    App-->>U: Muestra el error
  end
```

### Registrar gasto y recalcular balance
```mermaid
sequenceDiagram
  actor U as Miembro
  participant App as App React
  participant L as balances.js
  participant S as Supabase
  U->>App: Concepto, importe, participantes
  App->>App: Valida importe > 0
  App->>S: insert expenses
  S->>S: RLS: ¿es miembro del piso?
  S-->>App: OK
  App->>S: select expenses, members
  S-->>App: datos del piso
  App->>L: computeBalances(members, expenses)
  L-->>App: saldos
  App->>L: settleUp(saldos)
  L-->>App: transferencias mínimas
  App-->>U: Tarjeta de saldo + ticket + "Para quedar en paz"
```

## 4.4 Algoritmos de dominio
**Saldos (`computeBalances`):** por cada gasto, el pagador suma el importe y cada participante resta su parte (`importe / nº participantes`). El resultado se redondea a céntimos; la suma de todos los saldos es 0.

**Liquidación (`settleUp`):** algoritmo voraz. Se ordenan deudores y acreedores de mayor a menor importe y se emparejan; en cada paso se transfiere el mínimo entre lo que debe el deudor y lo que se le debe al acreedor. Para *n* personas genera como máximo *n − 1* transferencias.

**Rotación (`rotateChores`):** la tarea *i* en la semana *w* se asigna al miembro `(i + w) mod n`. La semana se calcula de forma determinista a partir de la fecha, así que todos los miembros ven la misma asignación sin guardarla.

## 4.5 Integraciones
| Integración | Tipo | Propósito |
|---|---|---|
| Supabase Auth | SDK (HTTPS + JWT) | Identidad de usuario |
| Supabase REST/RPC | SDK (HTTPS) | Persistencia |
| GitHub → GitHub Actions | Webhook | CI en cada push |
| GitHub → Vercel | Integración Git | Despliegue continuo |
| Google Fonts | CDN | Tipografías Space Grotesk y JetBrains Mono |
