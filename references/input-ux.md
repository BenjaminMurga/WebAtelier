# Estándar de Entradas de Datos: Formato Numérico en Vivo y Placeholders No Destructivos

## 1. Filosofía de Ingeniería de Captura de Datos

Un campo de formulario no es una caja de texto: es un contrato entre lo que el usuario piensa y lo que el sistema almacena. La regla es una sola y no admite excepciones:

> **El usuario escribe el dato en bruto; la interfaz lo muestra formateado. Nunca se le pide al usuario que formatee nada.**

Si alguien debe teclear `2000` para pagar veinte mil pesos, la interfaz está fallando. Debe ver `20.000` mientras escribe, sin pulsar nada, sin salir del campo y sin que el cursor salte.

El segundo principio es simétrico: **un ejemplo nunca es un dato**. Una pista de ejemplo se muestra de fondo, no se escribe dentro del campo, y por lo tanto no hay nada que borrar antes de empezar.

El tercero es de dominio: **si el campo solo admite números, el campo no acepta otra cosa**. Ni letras, ni símbolos, ni espacios, ni siquiera por un instante. Y esa restricción se sostiene al teclear, al pegar, al arrastrar y al autocompletar, no solo en el caso fácil.

---

## 2. Regla 1: Formato Numérico en Vivo (Separador de Miles)

### 2.1 Comportamiento obligatorio

| Requisito | Comportamiento esperado |
| :--- | :--- |
| **Mientras se escribe** | El separador de miles aparece en tiempo real: `2` → `20` → `200` → `2.000` → `20.000`. |
| **Al editar en el medio** | El cursor permanece donde el usuario lo dejó; no salta al final del campo. |
| **Al pegar** | Un valor pegado (`20000`, `20.000`, `$ 20.000`, `20,000`) se normaliza y se muestra con el formato canónico. |
| **Al enviar** | El backend recibe el valor crudo (`20000`), nunca el valor con separadores. |
| **Al volver a cargar** | El valor almacenado se re-formatea para mostrarse. |
| **Locale** | El separador lo define el locale del proyecto, no una constante escrita a mano. |

### 2.2 Separadores por locale

| Locale | Valor mostrado | Separador de miles | Separador decimal |
| :--- | :--- | :--- | :--- |
| `es-CL`, `es-ES`, `de-DE`, `pt-BR` | `20.000` | punto | coma |
| `en-US`, `en-GB`, `zh-CN` | `20,000` | coma | punto |
| `fr-FR` | `20 000` | espacio fino | coma |

El locale se declara una sola vez en el proyecto (token, configuración o `document.documentElement.lang`) y todos los formateadores lo consumen. Un `toLocaleString()` sin argumento es un defecto: depende del navegador del visitante y produce formatos distintos en la misma página.

### 2.3 Prohibiciones absolutas

* **Prohibido `type="number"` para dinero, cantidades o cualquier valor formateable.** No acepta separadores de miles, la rueda del ratón altera el valor sin intención, el formato decimal depende del locale del sistema operativo y `value` devuelve cadena vacía ante entradas inválidas. Se usa `type="text"` con `inputmode="numeric"`.
* **Prohibido formatear solo en `blur`.** El usuario debe ver el formato mientras escribe, no descubrirlo al salir del campo.
* **Prohibido reescribir `value` sin restaurar el cursor.** Es la causa número uno de campos "que se comen" la escritura.
* **Prohibido enviar el valor formateado al servidor.** `20.000` no es un número; se envía el crudo y se valida en el servidor.
* **Prohibido usar `Number()` sobre valores que pueden superar `2^53`.** El agrupamiento se hace sobre la cadena de dígitos, no sobre un flotante.

### 2.4 Implementación canónica (segura en precisión y en cursor)

```html
<label for="monto">Monto a transferir</label>
<input
  id="monto"
  type="text"
  inputmode="numeric"
  autocomplete="off"
  placeholder="Ej.: 20.000"
  aria-describedby="monto-formato"
/>
<p id="monto-formato" class="field-hint">Solo números. Los miles se separan automáticamente.</p>
<input type="hidden" name="monto" id="monto-raw" />
```

```js
// El separador proviene del locale del documento, jamás de una constante literal.
const LOCALE = document.documentElement.lang || 'es-CL';
const SEPARADOR_MILES = new Intl.NumberFormat(LOCALE).format(12345).replace(/\d/g, '');

// Agrupa la cadena de dígitos sin convertirla a Number: no hay pérdida de precisión.
function agrupar(digitos) {
  return digitos.replace(/\B(?=(\d{3})+(?!\d))/g, SEPARADOR_MILES);
}

// Normaliza cualquier entrada (pegado, autocompletado, valor inicial) a dígitos puros.
function aDigitos(texto) {
  return texto.replace(/[^\d]/g, '');
}

function formatearEnVivo(input, campoCrudo) {
  const valorPrevio = input.value;
  const cursorPrevio = input.selectionStart ?? valorPrevio.length;

  // Cuántos dígitos había antes del cursor: la referencia estable, no los caracteres.
  const digitosAntesDelCursor = aDigitos(valorPrevio.slice(0, cursorPrevio)).length;

  const digitos = aDigitos(valorPrevio);
  const formateado = agrupar(digitos);

  if (formateado !== valorPrevio) {
    input.value = formateado;
  }

  // Restaura el cursor contando dígitos, no índices de cadena.
  let posicion = 0;
  let contados = 0;
  while (posicion < input.value.length && contados < digitosAntesDelCursor) {
    if (/\d/.test(input.value[posicion])) contados++;
    posicion++;
  }
  input.setSelectionRange(posicion, posicion);

  campoCrudo.value = digitos; // lo que viaja al servidor
}

const input = document.getElementById('monto');
const campoCrudo = document.getElementById('monto-raw');

input.addEventListener('input', () => formatearEnVivo(input, campoCrudo));
input.addEventListener('paste', () => {
  // Deja que el navegador inserte el texto pegado y luego normaliza.
  requestAnimationFrame(() => formatearEnVivo(input, campoCrudo));
});
```

### 2.5 Valores decimales

Cuando el campo admite decimales, se separa primero la parte fraccionaria y se agrupa solo la entera:

```js
function formatearDecimal(texto, locale) {
  const limpio = texto.replace(/[^\d.,]/g, '');
  const separadorDecimal = new Intl.NumberFormat(locale).format(1.1).replace(/\d/g, '');
  const [entera, ...resto] = limpio.split(separadorDecimal);
  const decimales = resto.join('').slice(0, 2);
  const enteraAgrupada = agrupar(entera);
  return resto.length ? `${enteraAgrupada}${separadorDecimal}${decimales}` : enteraAgrupada;
}
```

El número de decimales se fija por dominio (2 para dinero, 0 para cantidades, 3 para peso), nunca por lo que el usuario escriba.

### 2.6 Accesibilidad del campo numérico

* `inputmode="numeric"` abre el teclado numérico en móviles sin las restricciones de `type="number"`.
* `aria-describedby` apunta a una pista visible con el formato esperado.
* El `<label>` visible nunca se sustituye por el placeholder.
* Un cambio de formato no debe disparar anuncios del lector de pantalla en cada pulsación: no se usa `aria-live` en el valor del campo.

---

## 3. Regla 2: Restricción de Entrada a Solo Números

### 3.1 Comportamiento obligatorio

| Situación | Comportamiento esperado |
| :--- | :--- |
| **Al teclear una letra o símbolo** | El carácter no aparece en el campo, ni siquiera de forma transitoria. |
| **Al pegar texto mixto** | `abc123` inserta `123`; el resto se descarta sin romper el valor previo. |
| **Al arrastrar texto al campo** | Se aplica la misma normalización que al pegar. |
| **Al autocompletar o dictar** | El valor resultante se normaliza antes de quedar en el campo. |
| **Al escribir** | Sin mensajes de error por pulsación: el rechazo es silencioso. |
| **Al salir del campo o enviar** | Si el valor es inválido o está incompleto, se comunica una sola vez, con `aria-invalid`. |
| **En el servidor** | Se valida tipo y rango siempre, aunque el cliente ya haya filtrado. |

### 3.2 Las cuatro capas de defensa (todas obligatorias)

| Capa | Mecanismo | Qué resuelve |
| :--- | :--- | :--- |
| **Teclado** | `inputmode="numeric"` | Abre el teclado numérico en móviles. |
| **Navegador** | `pattern="[0-9]*"` | Declara la semántica del campo y habilita la validación nativa. |
| **Cliente (JS)** | `beforeinput` + sanitización de `paste` y `drop` | Impide la inserción real, incluido lo que no pasa por el teclado. |
| **Servidor** | Validación de tipo y rango | Cubre cualquier omisión o manipulación del cliente. |

Una capa sola no basta. `inputmode` es solo una sugerencia de teclado; `pattern` no impide escribir; el filtrado en JS no sustituye la validación del servidor.

### 3.3 Implementación canónica

```html
<label for="codigo">Código postal</label>
<input
  id="codigo"
  type="text"
  inputmode="numeric"
  pattern="[0-9]*"
  maxlength="7"
  autocomplete="postal-code"
  placeholder="Ej.: 8320000"
/>
```

> **Nota sobre `maxlength`:** en este campo es válido porque el código postal no lleva separadores de miles. En cualquier campo que se formatee con separadores, `maxlength` cuenta los puntos como caracteres y corta el valor antes de tiempo: ahí el límite se aplica sobre los dígitos (§3.6).

```js
const input = document.getElementById('codigo');

// 1. Bloquea la inserción no numérica antes de que llegue al valor.
input.addEventListener('beforeinput', (evento) => {
  const esInsercion = evento.inputType.startsWith('insert');
  if (esInsercion && evento.data && /\D/.test(evento.data)) {
    evento.preventDefault();
  }
});

// 2. El pegado se sanitiza: entran solo los dígitos, en la posición del cursor.
input.addEventListener('paste', (evento) => {
  evento.preventDefault();
  const texto = (evento.clipboardData || window.clipboardData).getData('text');
  const digitos = texto.replace(/\D/g, '');
  if (digitos) {
    input.setRangeText(digitos, input.selectionStart, input.selectionEnd, 'end');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
});

// 3. El arrastre sigue la misma ruta que el pegado.
input.addEventListener('drop', (evento) => {
  evento.preventDefault();
  const texto = evento.dataTransfer.getData('text');
  const digitos = texto.replace(/\D/g, '');
  if (digitos) {
    input.setRangeText(digitos, input.selectionStart, input.selectionEnd, 'end');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
});
```

`beforeinput` es el evento correcto porque describe la intención de la edición antes de aplicarla y cubre teclado, dictado y métodos de entrada. `keydown` y `keypress` son legado: no ven el pegado, ni el arrastre, ni el autocompletado, ni la composición de teclados asiáticos.

### 3.4 Prohibiciones absolutas

* **Prohibido filtrar solo con `keydown` o `keypress`.** No cubre pegado, arrastre, autocompletado ni dictado por voz.
* **Prohibido `oninput="this.value = this.value.replace(/\D/g,'');"` como única defensa.** Reescribe el valor en cada pulsación y manda el cursor al final; además no bloquea la inserción, solo la corrige después.
* **Prohibido usar `maxlength` como límite de dígitos en campos con separador de miles.** Cuenta caracteres, y los puntos también cuentan. El límite se aplica sobre los dígitos (§3.6).
* **Prohibido bloquear sin `pattern` y sin validación en el servidor.**
* **Prohibido aplicar "solo dígitos" a dominios que admiten letras.** El RUT chileno lleva `K`, las patentes y los códigos alfanuméricos llevan letras. Ahí se valida con el patrón del dominio, no se bloquea a ciegas.

### 3.5 Feedback y accesibilidad

* Sin errores por pulsación: el rechazo silencioso es el comportamiento correcto, no una falta de feedback.
* El mensaje aparece al salir del campo o al enviar, una sola vez.
* `aria-invalid="true"` en el campo y `aria-describedby` apuntando al mensaje visible.
* El mensaje describe lo que se espera, no acusa al usuario: *"Este campo acepta solo números."*

### 3.6 Límite de dígitos en campos formateados

```js
// El límite se cuenta en dígitos, nunca en caracteres: los separadores no consumen cupo.
function limitarDigitos(input, maximo) {
  const digitos = input.value.replace(/\D/g, '').slice(0, maximo);
  input.value = agrupar(digitos); // agrupar() se define en §2.4
  input.dataset.raw = digitos;
}
```

---

## 4. Regla 3: Placeholders No Destructivos

### 4.1 El ejemplo es una pista visual, no un valor

| Mecanismo | Qué es | Se envía | Hay que borrarlo |
| :--- | :--- | :--- | :--- |
| `<label>` | Nombre permanente del campo | No | No |
| `placeholder` | Ejemplo de fondo, desaparece al escribir | No | No |
| `value` precargado con "Ej.: ..." | **Defecto grave** | Sí, si el usuario no lo borra | Sí |
| `<p class="field-hint">` | Instrucción o formato esperado | No | No |

**Prohibido escribir ejemplos dentro del valor del campo.** Un `value="Ej: 2000"` obliga a borrar antes de escribir, contamina el envío del formulario y hace que la validación acepte un dato falso.

### 4.2 Formulación correcta del ejemplo

El placeholder responde a *"¿qué va en esta casilla?"*, con el formato real ya aplicado:

```html
<input id="monto" type="text" inputmode="numeric" placeholder="Ej.: 20.000" />
<input id="telefono" type="tel" placeholder="Ej.: +56 9 1234 5678" />
<input id="sitio" type="url" placeholder="Ej.: https://misitio.com" />
<input id="fecha" type="text" placeholder="Ej.: 31-12-2026" />
```

Reglas de redacción:

* Prefijo `Ej.:` explícito. Sin él, el texto de fondo se confunde con un valor real.
* El ejemplo respeta el mismo formato que el campo aplicará al escribir.
* Unidades cuando aportan: `Ej.: 20.000 CLP`, `Ej.: 1,5 kg`.
* Nunca repetir el label en el placeholder (`Nombre` + `placeholder="Nombre"` es ruido puro).

### 4.3 Prohibiciones absolutas

* Prohibido `value` con texto de ejemplo en cualquier campo editable.
* Prohibido el ejemplo dentro de un `<textarea>` como contenido inicial.
* Prohibido usar el placeholder como único nombre accesible del campo (desaparece al escribir y no lo lee el lector de pantalla como etiqueta).
* Prohibido un placeholder que parezca un valor válido y se envíe por accidente: el campo se valida con `required` y con reglas de rango reales.
* Prohibido un placeholder con contraste insuficiente: el texto de ejemplo también cumple WCAG AA (≥ 4.5:1).

```css
/* El placeholder se estiliza explícitamente; el gris por defecto del navegador no es un token. */
::placeholder {
  color: var(--text-muted);
  opacity: 1; /* Firefox aplica opacidad propia por defecto */
}
```

---

## 5. Matriz de Síntomas y Soluciones

| Síntoma observado | Causa técnica | Solución canónica WebAtelier |
| :--- | :--- | :--- |
| El campo muestra `20000` y el usuario pierde la cuenta de los ceros | No hay formateo en vivo | Agrupar en el evento `input` (§2.4). |
| El cursor salta al final al corregir un dígito intermedio | Se reescribe `value` sin restaurar la selección | Restaurar el cursor contando dígitos previos (§2.4). |
| El formato aparece solo al salir del campo | Formateo en `blur` | Formatear en `input`. |
| El servidor recibe `20.000` y falla la validación | Se envía el valor formateado | Campo oculto con el crudo (§2.4). |
| La rueda del ratón cambia el monto sin querer | `type="number"` | `type="text"` + `inputmode="numeric"`. |
| Pegar `$ 20.000` deja basura en el campo | El pegado no se normaliza | Normalizar tras `paste` (§2.4). |
| El mismo sitio muestra `20.000` en un equipo y `20,000` en otro | `toLocaleString()` sin locale explícito | Locale declarado en el proyecto (§2.2). |
| Hay que borrar "Ej: 2000" antes de escribir | Ejemplo dentro de `value` | `placeholder` con prefijo `Ej.:` (§4.2). |
| Un formulario envía el texto de ejemplo como dato | Ejemplo precargado como valor | `placeholder` + `required` + validación real. |
| El lector de pantalla no anuncia el campo | Placeholder usado como etiqueta | `<label>` visible + `aria-describedby`. |
| Se pueden escribir letras en un campo de teléfono o código | Solo hay `inputmode`, sin filtro real | `beforeinput` + `pattern` + sanitización de pegado (§3.3). |
| Pegar `abc123` deja basura o vacía el campo | El pegado no se intercepta | Sanitizar `paste` y `drop` (§3.3). |
| El cursor salta al final al escribir | `oninput` con `replace` sin restaurar el caret | Filtrar en `beforeinput`, no reescribir el valor (§3.3). |
| `maxlength` corta el valor antes de lo esperado | Cuenta los separadores de miles como caracteres | Limitar dígitos, no caracteres (§3.6). |
| El campo de RUT rechaza la letra `K` | "Solo dígitos" aplicado a un dominio alfanumérico | Patrón propio del dominio (§3.4). |

---

## 6. Checklist de Aceptación

Antes de declarar terminado cualquier formulario, se verifica punto por punto:

- [ ] Ningún campo monetario o de cantidad usa `type="number"`.
- [ ] Todo campo numérico formatea en vivo, mientras se escribe.
- [ ] El cursor no salta al editar en el medio del valor.
- [ ] Pegar un valor con separadores, símbolo de moneda o espacios produce el formato canónico.
- [ ] El payload enviado contiene solo dígitos (y el separador decimal cuando aplica).
- [ ] El separador de miles proviene del locale del proyecto, no de una constante literal.
- [ ] Ningún campo tiene texto de ejemplo dentro de `value` ni dentro del `<textarea>`.
- [ ] Cada ejemplo usa el prefijo `Ej.:` y muestra el formato real esperado.
- [ ] Todo campo tiene `<label>` visible; el placeholder nunca es la única etiqueta.
- [ ] El placeholder cumple contraste AA y está estilizado con un token del sistema.
- [ ] Los valores de ejemplo no pueden enviarse como datos válidos.
- [ ] Todo campo de dominio numérico rechaza letras y símbolos al teclear, pegar y arrastrar.
- [ ] El filtrado usa `beforeinput` y sanitiza `paste` y `drop`; no depende de `keydown` ni de `keypress`.
- [ ] Cada campo declara `inputmode` y `pattern` coherentes con su dominio.
- [ ] Los límites de longitud se cuentan en dígitos, no en caracteres, en campos con separadores.
- [ ] Los campos alfanuméricos (RUT, patentes, códigos) validan con su patrón propio en lugar de bloquear a ciegas.
- [ ] El servidor valida tipo y rango aunque el cliente ya haya filtrado.

---

## 7. Ubicación en el Flujo Operativo

* **Fase 5 (Diseño del Sistema):** se definen los tokens de campo, la pista de formato y el locale numérico del proyecto.
* **Fase 6 (Desarrollo):** se implementa el formateo en vivo y los placeholders no destructivos antes de conectar el envío.
* **Fase 9 (Auditoría Anti-AI):** se revisa que ningún ejemplo viva dentro de un `value`, que ningún campo numérico quede sin formato en vivo y que ningún campo de dominio numérico acepte texto.
