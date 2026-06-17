# Proyecto Informático — Análisis Numérico 2026

**Tema:** Teoría de Errores — Propagación de errores en funciones de varias variables  
**Integrantes:** Nicolás Pérez, Benjamín Bastán  
**Carrera:** Ingeniería Electrónica — Universidad de Mendoza

---

## Descripción

Esta herramienta permite calcular la **cota de error absoluto**, el **error relativo** y el **error porcentual** de una función matemática de varias variables, dado el valor y la cota de error de cada una de ellas.

La aplicación está orientada a problemas de medición en ingeniería electrónica, donde las magnitudes involucradas (tensión, corriente, resistencia, frecuencia, etc.) siempre poseen una incertidumbre asociada al instrumento de medición o al redondeo de valores tabulados.

---

## Fundamento teórico

Dada una función $f(x_1, x_2, \ldots, x_n)$ donde cada variable $x_i$ tiene una cota de error $\Delta x_i$, la **cota de error absoluto** se calcula mediante la fórmula de propagación de errores:

$$\Delta f = \sum_{i=1}^{n} \left| \frac{\partial f}{\partial x_i} \right| \cdot \Delta x_i$$

Esta expresión representa el peor caso posible: todos los errores individuales se acumulan en la misma dirección.

A partir de $\Delta f$ se definen también:

- **Cota de error relativo:** $\rho^0 = \left| \dfrac{\Delta f}{f} \right|$

- **Cota de error porcentual:** $\delta\% = \left| \dfrac{\Delta f}{f} \right| \times 100$

Ambas son indefinidas cuando $f = 0$.

### Cálculo de derivadas parciales

Las derivadas parciales se calculan **numéricamente** mediante la fórmula de diferencias centradas:

$$\frac{\partial f}{\partial x_i} \approx \frac{f(x_i + h) - f(x_i - h)}{2h}$$

donde $h$ es un incremento suficientemente pequeño ($h = 10^{-8}$ escalado al valor de la variable). El escalado es necesario porque en punto flotante de 64 bits, si $h$ es demasiado pequeño respecto al valor de la variable, la suma $x + h$ se redondea al mismo valor, anulando la diferencia y haciendo que la derivada numérica dé cero. Este método tiene error de orden $O(h^2)$, lo que garantiza una buena precisión para las magnitudes habituales en problemas de ingeniería.

Se optó por derivación numérica en lugar de derivación simbólica porque para herramientas de este tipo se prioriza la simplicidad y velocidad de implementación sobre la precisión milimétrica. El error introducido por el método numérico es del orden de $O(h^{2}) \approx 10^{-16}$, varios órdenes de magnitud por debajo de cualquier cota de error típica en mediciones de ingeniería.

---

## Estructura del proyecto

```
/
├── main.html               # Interfaz de la aplicación
├── main.js                 # Lógica de cálculo y validaciones
├── styles.css              # Estilos visuales
├── mathjs.min.js           # Biblioteca para evaluación de expresiones matemáticas
├── sweetalert2.min.js      # Biblioteca para diálogos de alerta
└── sweetalert2.min.css     # Estilos de SweetAlert2
```

---

## Instrucciones de ejecución

No se requiere instalación ni servidor. La aplicación corre directamente en el navegador.

1. Descargar o clonar el repositorio completo.
2. Asegurarse de que todos los archivos estén en la **misma carpeta**.
3. Abrir `main.html` con cualquier navegador moderno (Chrome, Firefox, Edge).

> **Nota:** Los archivos `mathjs.min.js`, `sweetalert2.min.js` y `sweetalert2.min.css` deben estar presentes en la misma carpeta que `main.html`. La aplicación no realiza peticiones externas.

---

## Modo de uso

1. Ingresar la función en el campo **Función** (ver sintaxis admitida presionando el botón **?**).
2. Por cada variable de la función, completar:
   - **Variable:** nombre de la variable (una letra, ej: `x`)
   - **Valor:** valor numérico o expresión (ej: `sqrt(2)`, `e^2`, `1.5`)
   - **Cota de error:** incertidumbre asociada (ej: `0.0005`)
   - **Decimales (opcional):** si el valor fue redondeado, indicar a cuántos decimales
3. Usar **Añadir variable** para incorporar más variables.
4. Presionar **Calcular error**.

### Sintaxis admitida para funciones

| Operación | Sintaxis |
|---|---|
| Exponente | `x^2`, `y^-1` |
| Raíz cuadrada | `sqrt(x)` |
| Raíz enésima | `x^(1/n)` |
| Seno, coseno, tangente | `sin(x)`, `cos(x)`, `tan(x)` |
| Exponencial | `exp(x)`, `e^x` |
| Logaritmo natural | `log(x)` |
| Constante π | `pi` |
| Constante e | `e` |

Las funciones trigonométricas operan en **radianes**.

---

## Ejemplos

### Ejemplo 1 — Cociente de dos magnitudes medidas

Se mide una tensión $V = \sqrt{2} \approx 1.414 \text{ V}$ (redondeada a 3 decimales) y una resistencia $R = 1 \text{ Ω}$ exacta, ambas con instrumentos de precisión $\pm 0.0005$. Se quiere calcular la corriente $I = V/R$.

| Campo | Variable `v` (tensión) | Variable `r` (resistencia) |
|---|---|---|
| Variable | `v` | `r` |
| Valor | `sqrt(2)` | `1` |
| Cota de error | `0.0005` | `0.0005` |
| Decimales | `3` | — |

**Función:** `v/r`

**Resultados:**

| Magnitud | Valor |
|---|---|
| $f$ | $1.414$ |
| $\Delta f$ | $0.000427$ |
| $\rho^0$ | $0.000604$ |
| $\delta\%$ | $0.0604\%$ |

---

### Ejemplo 2 — Potencia disipada en una resistencia

La potencia disipada es $P = V^2 / R$. Se tiene $V = 5.00 \text{ V}$ con cota $\Delta V = 0.05 \text{ V}$, y $R = 220 \text{ Ω}$ con cota $\Delta R = 1 \text{ Ω}$.

| Campo | Variable `V` | Variable `R` |
|---|---|---|
| Variable | `V` | `R` |
| Valor | `5` | `220` |
| Cota de error | `0.05` | `1` |
| Decimales | — | — |

**Función:** `V^2/R`

**Resultados:**

| Magnitud | Valor |
|---|---|
| $f$ | $0.1136\ldots$ W |
| $\Delta f$ | $0.0028$ W |
| $\rho^0$ | $0.0245$ |
| $\delta\%$ | $2.45\%$ |

---

## Bibliotecas utilizadas

- [math.js](https://mathjs.org/) — Evaluación y parseo de expresiones matemáticas.
- [SweetAlert2](https://sweetalert2.github.io/) — Diálogos de alerta y resultados.

## Notas finales
Este repositorio fue creado una vez finalizado el proyecto, por lo que el historial de commits no refleja el proceso de desarrollo ni las contribuciones de ambos integrantes.