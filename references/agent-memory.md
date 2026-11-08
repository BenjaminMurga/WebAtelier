# Módulo de Memoria Persistente del Proyecto

## 1. El Problema que Resuelve

Un agente no tiene memoria entre sesiones. Cada vez que se abre un hilo nuevo, el modelo redescubre el proyecto desde cero: repite decisiones ya tomadas, contradice acuerdos anteriores, regenera componentes que ya existían, reintroduce patrones que se habían erradicado y vuelve a preguntar lo que el usuario ya respondió.

La consecuencia no es solo lentitud. Es **deriva**: dos sesiones distintas producen dos interpretaciones distintas del mismo proyecto, y el código acumula capas incompatibles.

La memoria no puede vivir en el modelo. Vive en el repositorio.

---

## 2. Principio Rector

> **El agente olvida. El proyecto recuerda.**

Todo conocimiento que deba sobrevivir a una sesión se escribe en un archivo versionado del repositorio, en texto plano, legible por humanos y por agentes. Si no está escrito, no existe: no se asume, no se recuerda y no se hereda.

Un archivo de memoria no es documentación decorativa. Es un contrato de lectura obligatoria antes de escribir código y de escritura obligatoria después de terminar una unidad de trabajo.

---

## 3. Estructura Obligatoria

```
AGENTS.md                  # Contrato del proyecto para cualquier agente (raíz)
HANDOFF.md                 # Bitácora de sesiones, append-only (raíz)
DESIGN-SPEC.md             # Especificación visual aprobada en el Hard Gate (raíz)
docs/memory/
  decisions.md             # Decisiones costosas de revertir (ADR ligero)
  components.md            # Inventario de componentes reutilizables
  glossary.md              # Vocabulario del dominio del cliente
  open-questions.md        # Decisiones pendientes y su estado
  known-issues.md          # Defectos conocidos con reproducción
  archive/
    handoff-YYYY.md        # Bitácoras antiguas, fuera de la ventana activa
```

Cada archivo se crea con su encabezado y su propósito en la primera sesión, aunque esté vacío. Un archivo ausente es una señal de que el proyecto nunca fue inicializado, no una autorización para improvisar.

### 3.1 Contenido mínimo por archivo

| Archivo | Qué contiene | Qué nunca contiene |
| :--- | :--- | :--- |
| `AGENTS.md` | Stack, gestor de paquetes, comandos de build/test/lint, convenciones de nombres, rutas prohibidas | Preferencias personales, credenciales |
| `HANDOFF.md` | Una entrada por unidad de trabajo con seis campos fijos (§6) | Volcados de conversación, código pegado |
| `DESIGN-SPEC.md` | Dirección de arte aprobada, tokens, tipografías, decisiones de layout | Bocetos descartados |
| `decisions.md` | ADR ligero por decisión reversible con costo (§7) | Decisiones triviales o ya obvias en el código |
| `components.md` | Nombre, ruta, variantes y dónde se usa cada componente | Copias del código del componente |
| `glossary.md` | Términos del dominio del cliente y su significado exacto | Sinónimos inventados por el agente |
| `open-questions.md` | Pregunta, quién decide, estado, fecha | Preguntas ya resueltas (se cierran, no se acumulan) |
| `known-issues.md` | Defecto, pasos de reproducción, severidad, estado | Lista de deseos de funcionalidades |

---

## 4. Protocolo de Lectura (antes de escribir código)

El orden es fijo y no se altera:

1. `AGENTS.md` — cómo se trabaja en este proyecto.
2. `HANDOFF.md` — las **tres últimas entradas**, no el archivo completo.
3. `DESIGN-SPEC.md` — qué se aprobó visualmente.
4. `docs/memory/decisions.md` — qué ya se decidió y no se vuelve a discutir.
5. `docs/memory/components.md` — qué ya existe y debe reutilizarse.
6. `docs/memory/open-questions.md` — qué está pendiente de decisión humana.

**Regla de bloqueo:** no se inicia la Fase 3 (Dirección de Arte) ni la Fase 6 (Desarrollo) sin haber leído esta secuencia. Si un archivo no existe, se crea vacío con su encabezado antes de continuar; no se salta el paso.

**Regla de conflicto:** si la memoria contradice la petición actual del usuario, gana el usuario, y la contradicción se registra como nueva entrada. La memoria nunca se usa para negarle un cambio al usuario; se usa para no repetir trabajo ni reintroducir defectos.

---

## 5. Protocolo de Escritura (después de cada unidad de trabajo)

Una unidad de trabajo es un cambio coherente y verificable, no un archivo tocado.

| Cuándo | Qué se escribe |
| :--- | :--- |
| Al cerrar una unidad de trabajo | Una entrada en `HANDOFF.md` con los seis campos de §6 |
| Al tomar una decisión costosa de revertir | Un ADR en `decisions.md` (§7) |
| Al crear o modificar un componente | Su ficha en `components.md` |
| Al descubrir un término del dominio | Su definición en `glossary.md` |
| Al abrir o cerrar una decisión pendiente | Una línea en `open-questions.md` |
| Al encontrar un defecto no resuelto | Una ficha en `known-issues.md` |

La escritura ocurre **antes** de declarar el trabajo terminado. Un trabajo sin entrada de memoria está incompleto, aunque el código funcione.

---

## 6. Formato de Entrada en `HANDOFF.md`

```md
## 2026-02-14 · Sesión 12
**Objetivo:** Formateo numérico en vivo en el checkout.
**Cambios:** `components/amount-input.js` (nuevo), `checkout.html`, `styles/tokens.css`.
**Decisiones:** Separador de miles derivado de `Intl.NumberFormat(locale)`; ver ADR-007.
**Verificación:** `npm test` ✅ · `npm run audit:screen` ✅ (4/4 viewports) · `npm run lint` ✅
**Pendiente:** Validación de servidor del monto crudo.
**Riesgo:** none
```

Reglas del formato:

* Fecha absoluta `YYYY-MM-DD`. Nunca "ayer", "la semana pasada" ni "recientemente".
* Los seis campos son obligatorios. Si un campo no aplica, se escribe `N/A`, no se omite.
* `Verificación` cita comandos y su resultado real. Nunca se escribe "✅" sin haber ejecutado el comando.
* `Riesgo` usa la misma escala del proyecto (`none` o el ítem de riesgo con su motivo).
* Rutas relativas al repositorio, siempre.

---

## 7. Formato de ADR Ligero

```md
### ADR-007 · Separador de miles derivado del locale
- **Fecha:** 2026-02-14
- **Estado:** aceptada
- **Contexto:** El checkout mostraba `20000` en bruto y el usuario debía contar ceros.
- **Decisión:** Agrupar en vivo con el separador del locale del documento, sobre la cadena de dígitos, preservando el cursor.
- **Consecuencias:** El payload envía dígitos crudos. Se descarta `type="number"`. Requiere validación de servidor.
- **Alternativas descartadas:** `toLocaleString()` sin locale (formato inconsistente entre navegadores).
```

Un ADR se escribe cuando revertir la decisión costaría más que documentarla: elección de librería, formato de datos, esquema de tokens, estrategia de renderizado, contrato de API. No se escribe un ADR por renombrar una variable.

---

## 8. Reglas de Higiene

* **Append-only.** Una entrada pasada nunca se reescribe. Se corrige con una entrada nueva que la supersede y la nombra.
* **Sin secretos.** Nunca credenciales, tokens, cadenas de conexión ni datos personales de usuarios reales.
* **Sin código generado.** Se registran rutas, decisiones y contratos, no copias de archivos que ya están en el repositorio.
* **Acotado.** `HANDOFF.md` conserva las últimas 20 sesiones; las anteriores se mueven a `docs/memory/archive/handoff-YYYY.md`.
* **Una entrada por unidad de trabajo**, no por archivo modificado.
* **Sin duplicación.** Si un dato ya vive en `DESIGN-SPEC.md` o en el código, la memoria lo referencia, no lo copia.
* **Legible sin contexto.** Cualquier agente que abra el archivo debe entender la entrada sin haber participado en la sesión.

---

## 9. Qué No Es Memoria

| Anti-patrón | Por qué no sirve | Qué usar en su lugar |
| :--- | :--- | :--- |
| Volcar el historial de la conversación | Ilegible, crece sin límite y arrastra ruido | Entrada de seis campos en `HANDOFF.md` |
| Duplicar el README | Dos fuentes de verdad que divergen | `AGENTS.md` para el agente, README para el usuario |
| Registrar cada archivo tocado | Ruido sin decisiones | Una entrada por unidad de trabajo |
| Guardar el código del componente | Se desincroniza del repositorio | Ruta y contrato en `components.md` |
| Anotar "pendiente: revisar" | No accionable | Pregunta concreta con responsable en `open-questions.md` |
| Confiar en la memoria del modelo | No persiste entre sesiones | Archivo versionado |

---

## 10. Integración con el Flujo Operativo de 10 Fases

| Fase | Uso de la memoria |
| :--- | :--- |
| **Fase 1 — Comprensión** | Se ejecuta el protocolo de lectura completo (§4). Si el proyecto no tiene memoria, se inicializa la estructura (§3). |
| **Fase 3 — Dirección de Arte** | La dirección aprobada se escribe en `DESIGN-SPEC.md` antes de implementar. |
| **Fase 5 — Diseño del Sistema** | Los tokens aprobados se registran en `DESIGN-SPEC.md` y se referencian desde `components.md`. |
| **Fase 6 — Desarrollo** | Cada componente nuevo o modificado se registra en `components.md`. |
| **Fase 9 — Auditoría Anti-AI** | Se revisa que la interfaz no reintroduzca defectos listados en `known-issues.md`. |
| **Fase 10 — Validación y Entrega** | Se escribe la entrada de `HANDOFF.md`, se cierran las preguntas resueltas y se actualiza `known-issues.md`. |

---

## 11. Checklist de Aceptación

- [ ] `AGENTS.md` existe y declara stack, comandos y convenciones.
- [ ] `HANDOFF.md` tiene una entrada de la sesión actual con los seis campos completos.
- [ ] Todo campo `Verificación` cita comandos ejecutados con su resultado real.
- [ ] Toda decisión costosa de revertir tiene su ADR en `decisions.md`.
- [ ] `components.md` lista los componentes reutilizables con ruta y variantes.
- [ ] `open-questions.md` contiene solo decisiones realmente pendientes.
- [ ] `known-issues.md` refleja los defectos abiertos con reproducción.
- [ ] Ningún archivo de memoria contiene secretos ni datos personales.
- [ ] `HANDOFF.md` está dentro de su ventana de 20 sesiones y el resto está archivado.
- [ ] Ninguna entrada pasada fue reescrita.

---

## 12. Relación con la Memoria Nativa del Runtime

Algunos entornos de agente ofrecen memoria persistente propia (servidores MCP de memoria, bases vectoriales, almacenes de observaciones). Esa capacidad **complementa** este módulo, nunca lo sustituye.

| Aspecto | Memoria del repositorio (este módulo) | Memoria nativa del runtime |
| :--- | :--- | :--- |
| **Fuente de verdad** | Sí | No |
| **Portabilidad** | Cualquier agente, cualquier herramienta | Solo el runtime que la soporta |
| **Revisable en un pull request** | Sí | No |
| **Sobrevive a un cambio de herramienta** | Sí | No |
| **Velocidad de consulta** | Lectura de archivos | Índice o búsqueda semántica |

Reglas de convivencia:

* **Nada vive solo en la memoria nativa.** Si un dato importa, se escribe también en el repositorio. La memoria nativa es un índice, no un almacén primario.
* **La memoria nativa se reconstruye desde el repositorio**, no al revés. Si hay conflicto, gana el archivo versionado.
* **Nunca se guardan secretos** en ninguna de las dos.
* **La memoria nativa no es autorización.** Recordar una preferencia no autoriza una acción destructiva, un despliegue ni un gasto.

---

## 13. Matriz de Síntomas y Soluciones

| Síntoma observado | Causa | Solución |
| :--- | :--- | :--- |
| El agente "olvidó" una decisión de la sesión anterior | No se escribió o no se leyó la memoria | Protocolo de lectura §4 y escritura §5 |
| Dos sesiones producen componentes distintos para lo mismo | `components.md` vacío o desactualizado | Registrar cada componente al crearlo |
| El agente reimplementa algo que ya existía | No leyó `components.md` | Lectura obligatoria antes de la Fase 6 |
| Se reintroduce un defecto ya corregido | `known-issues.md` no refleja el estado | Actualizar estado al corregir |
| `HANDOFF.md` crece hasta ser ilegible | Sin ventana ni archivo | Ventana de 20 sesiones + `archive/` |
| La memoria contradice al usuario | Se usó como autoridad en lugar de contexto | Gana el usuario; se registra la contradicción |
| El agente declara "verificado" sin evidencia | Campo `Verificación` sin comandos | Citar comando y resultado real, siempre |
