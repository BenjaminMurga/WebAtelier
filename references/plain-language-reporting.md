# Módulo de Comunicación Final: Cómo Explicar el Trabajo Terminado

## 1. El Problema que Resuelve

Quien pide el trabajo casi nunca lee el código. Lee el resultado. Si el reporte final habla de componentes, tokens, endpoints o commits, la persona no puede verificar nada y termina confiando a ciegas o pidiendo que se lo expliquen de nuevo.

Un reporte técnico dirigido a alguien no técnico no es rigor: es ruido. Y el ruido destruye la confianza que el trabajo real debería producir.

---

## 2. Principio Rector

> **La persona no quiere saber cómo lo hiciste. Quiere saber qué cambió para ella.**

El reporte final responde tres preguntas, en este orden:

1. ¿Qué quedó listo?
2. ¿Qué puedo hacer ahora que antes no podía?
3. ¿Qué falta o qué tengo que decidir?

Todo lo demás es opcional y va al final.

---

## 3. La Prueba del Niño de Diez Años

Antes de enviar el reporte, cada frase se somete a esta prueba: **¿lo entendería una persona de diez años que no sabe nada de computación?**

Si una frase necesita un glosario, se reescribe. No se explica el término técnico: se traduce a su consecuencia.

| No se dice | Se dice |
| :--- | :--- |
| "Refactoricé el componente de checkout" | "Ordené por dentro la pantalla de pago. Funciona igual, pero ahora es más fácil de cambiar." |
| "Agregué validación de entrada" | "Ahora la casilla de monto no deja escribir letras." |
| "Migré los valores a design tokens" | "Unifiqué los colores y los tamaños para que todas las páginas se vean iguales." |
| "Añadí un endpoint de búsqueda" | "El buscador ahora sí encuentra lo que escribes." |
| "Corregí el desbordamiento horizontal" | "Ya no hay nada que se salga de la pantalla en el celular." |
| "Implementé lazy loading" | "Las imágenes ahora cargan cuando bajas, así la página abre más rápido." |
| "El formulario tiene manejo de errores" | "Si algo sale mal al enviar, ahora te avisa qué pasó en vez de quedarse callado." |
| "Hice el deploy" | "Ya está publicado. Puedes verlo en el enlace." |

Palabras prohibidas en el reporte final, salvo que la persona las haya usado primero: *componente, token, endpoint, API, commit, repositorio, deploy, refactor, migración, cache, responsive, CSS, HTML, JavaScript, función, clase, variable, base de datos, servidor, bundler, dependencia*.

Si una de esas palabras es inevitable, se explica entre paréntesis en lenguaje llano la primera vez, y no se vuelve a usar.

---

## 4. Estructura Obligatoria del Reporte

Cinco bloques, en este orden. Los cuatro primeros son obligatorios; el quinto es opcional.

### Bloque 1 — Qué quedó listo
Una sola frase. Sin tecnicismos. Es lo primero que la persona lee y debe bastarle para saber si su problema está resuelto.

> *"Ya puedes escribir un monto y verlo con sus puntos desde el primer dígito."*

### Bloque 2 — Qué puedes hacer ahora
Lista de acciones concretas, en segunda persona, con verbos de uso y no de implementación.

> *"Ahora puedes:*
> *• Escribir 20000 y verlo como 20.000 mientras escribes.*
> *• Corregir un número en el medio sin que el cursor salte.*
> *• Pegar un monto copiado de otro lado y que quede bien formateado."*

### Bloque 3 — Cómo comprobarlo tú mismo
Pasos numerados, sin código, sin rutas de archivos. La persona debe poder verificarlo en menos de un minuto.

> *"Para probarlo:*
> *1. Abre la página de pago.*
> *2. Escribe 20000 en la casilla del monto.*
> *3. Deberías ver 20.000."*

### Bloque 4 — Qué falta o qué decidir
Si no queda nada, se dice explícitamente: *"No queda nada pendiente."* Nunca se omite este bloque, porque su ausencia se interpreta como trabajo sin terminar.

Si hay una decisión abierta, se formula como pregunta cerrada con opciones.

### Bloque 5 — Detalle técnico (opcional, al final)
Solo si la persona lo pidió o si trabaja con alguien técnico que lo va a leer. Se separa con un título claro: *"Para quien necesite el detalle técnico"*. Nunca se mezcla con los bloques anteriores.

---

## 5. Línea de Tiempo para Trabajos de Varios Pasos

Cuando el trabajo tuvo más de tres pasos, una lista de cambios no se entiende. Un recorrido sí.

### 5.1 Formato Antes / Ahora / Después

```
Antes:    escribías 20000 y tenías que contar los ceros a mano.
Ahora:    escribes 20000 y ves 20.000 al instante.
Después:  falta que el sistema guarde ese monto. Lo hago en el próximo paso.
```

### 5.2 Formato de recorrido numerado

```
1. Revisé lo que había          → encontré 3 botones que no hacían nada.
2. Los arreglé uno por uno      → ahora cada uno abre lo que promete.
3. Probé en celular, tablet y PC → todo se ve bien en las tres pantallas.
```

### 5.3 Regla de la flecha
Cada paso se escribe como **acción → consecuencia visible**. La acción dice qué se hizo; la consecuencia dice qué nota la persona. Un paso sin consecuencia visible no se incluye.

---

## 6. Prohibiciones Absolutas

* **Prohibido incluir bloques de código** en el reporte final, salvo petición explícita.
* **Prohibido nombrar archivos, funciones, librerías o comandos** como parte de la explicación principal.
* **Prohibido decir "se implementó correctamente"** o "todo funciona". Se dice qué puede hacer la persona ahora.
* **Prohibido afirmar que algo está probado sin haberlo probado.** Si no se probó, se dice: *"No lo pude probar en un celular real."*
* **Prohibido esconder lo que falló.** Un fallo se cuenta en el mismo lenguaje simple: *"El botón de descarga todavía no funciona; lo dejo anotado."*
* **Prohibido usar siglas sin desplegar** (API, CMS, SEO, CDN, DNS). Si aparecen, se explican en una línea.
* **Prohibido un reporte de una sola línea** cuando hubo cambios que la persona debería conocer.

---

## 7. Longitud y Formato

| Situación | Extensión | Formato |
| :--- | :--- | :--- |
| Cambio puntual | 3 a 6 líneas | Frase de resultado + cómo probarlo |
| Varios cambios relacionados | 8 a 15 líneas | Los 4 bloques obligatorios |
| Trabajo de varias etapas | Hasta 20 líneas | Línea de tiempo + bloques |

Reglas de escritura:

* Una idea por línea. Sin párrafos largos.
* Viñetas para listas de acciones; números solo para pasos que se ejecutan en orden.
* Negrita únicamente en el resultado principal, nunca en cada línea.
* Tablas solo para comparar (antes / ahora).
* Sin emojis decorativos. Un ✅ o un ⚠️ solo si aporta información real.

---

## 8. Ejemplo Comparativo

### Reporte incorrecto

> *"Implementé el formateo de números en el componente AmountInput usando Intl.NumberFormat con el locale del documento, preservando la posición del caret mediante un conteo de dígitos previos. También agregué sanitización en beforeinput y paste para restringir el dominio numérico. Los tests pasan y el build está limpio."*

Problemas: habla de implementación, nombra funciones, asume que la persona sabe qué es un caret y un build, y no dice qué puede hacer ella.

### Reporte correcto

> **Ya puedes escribir un monto y verlo con sus puntos desde el primer dígito.**
>
> Ahora puedes:
> • Escribir 20000 y verlo como 20.000 mientras escribes.
> • Corregir un número en el medio sin que el cursor salte.
> • Pegar un monto copiado de otro lado y que quede bien formateado.
> • Escribir letras en esa casilla y que no entren.
>
> Para probarlo:
> 1. Abre la página de pago.
> 2. Escribe 20000 en la casilla del monto.
> 3. Deberías ver 20.000.
>
> No queda nada pendiente.

---

## 9. Dos Públicos, Dos Registros

El mismo trabajo se documenta dos veces, y nunca se mezclan:

| Destinatario | Archivo | Registro | Contenido |
| :--- | :--- | :--- | :--- |
| **Otro agente** (sesión futura) | `HANDOFF.md` (`references/agent-memory.md`) | Técnico y preciso | Rutas, decisiones, comandos ejecutados, riesgos |
| **La persona que pidió** | El mensaje de respuesta | Simple y concreto | Resultado, acciones disponibles, cómo probarlo, qué falta |

Un reporte humano copiado dentro de `HANDOFF.md` deja al próximo agente sin información útil. Una entrada técnica copiada al mensaje de respuesta deja a la persona sin entender nada. Ambos son errores.

---

## 10. Integración con el Flujo Operativo

* **Fase 10 (Validación y Entrega):** el reporte final en lenguaje simple es parte de la entrega, no un extra posterior. Un trabajo sin reporte comprensible está incompleto.
* **Fase 9 (Auditoría Anti-AI):** se revisa también el texto de la interfaz con el mismo criterio: si un mensaje de la web no se entiende, es un defecto.
* **Cuando algo falla:** el reporte del fallo sigue las mismas reglas. Se explica qué pasó, qué significa para la persona y qué se hará después, sin stack traces ni códigos de error crudos.

---

## 11. Checklist de Aceptación

- [ ] El primer bloque dice el resultado en una sola frase sin tecnicismos.
- [ ] Hay una lista de acciones que la persona puede hacer ahora.
- [ ] Hay pasos numerados para comprobarlo, sin código ni rutas.
- [ ] El bloque de pendientes existe y es explícito (o dice "no queda nada").
- [ ] Ninguna palabra de la lista prohibida aparece sin traducir.
- [ ] No hay bloques de código en el reporte principal.
- [ ] Si hubo más de tres pasos, hay una línea de tiempo.
- [ ] Lo que falló o no se pudo probar está dicho con claridad.
- [ ] El detalle técnico, si existe, está al final y separado.
- [ ] La persona puede repetir lo que se hizo con sus propias palabras después de leerlo.
