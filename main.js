// ' -------------------------
// ' General constants used in
// ' -------------------------

const vars = document.getElementById("variables");
const func = document.getElementById("function");

// ? Paso para diferencias centradas. Se escala por el valor de cada variable en process()
const h = 1e-8;

// ? Palabras reservadas de math.js que no deben tratarse como variables definidas por el usuario
const reservedWords = [
    "sin",
    "cos",
    "tan",
    "sqrt",
    "exp",
    "log",
    "pi",
    "e"
]

// ? Genera el HTML de un bloque de variable. El parámetro number se usa para
// ? identificar el botón "Eliminar" con el índice correcto
const variableHTML = (number) => {
    return `<div class="variable">
        <div class="variable-grid">
            <div>
                <label>Variable</label>
                <input type="text" class="var" placeholder="x" maxlength="1">
            </div>
            <div>
                <label>Valor</label>
                <input type="text" class="value" placeholder="sqrt(2)">
            </div>
            <div>
                <label>Cota de error</label>
                <input type="text" class="error" placeholder="0.0005">
            </div>
            <div>
                <label>Decimales</label>
                <input type="number" class="decimals" placeholder="3">
            </div>
        </div>
        <button class="delete" onclick="removeVar(${number})">
            Eliminar variable
        </button>
    </div>`
};

// ' -------------------------
// ' General utility functions
// ' -------------------------

// ? Muestra un diálogo de error con SweetAlert2
// * La función es llamada antes de devolver true en initValidations() e intermediateValidations()
function errorSwal(message) {
    Swal.fire({
        icon: "error",
        title: "Error",
        text: message
    })
}

// ? Devuelve los cuatro HTMLCollections de inputs del DOM:
// ? [símbolos, valores, cotas de error, decimales]
function getVariables(){
    return [
        document.getElementsByClassName("var"),
        document.getElementsByClassName("value"),
        document.getElementsByClassName("error"),
        document.getElementsByClassName("decimals")
    ];
}

// ? Extrae los valores actuales de todos los inputs y los devuelve como cuatro arrays de strings:
// ? [símbolos, valores, errores, decimales]
function getVariablesValues() {
    let [vaa, val, err, dec] = getVariables();
    let vaal = [];
    let vall = [];
    let errl = [];
    let decl = [];

    for (let i = 0; i < vaa.length; i++) {
        vaal.push(vaa[i].value);
        vall.push(val[i].value);
        errl.push(err[i].value);
        decl.push(dec[i].value);
    };

    return [vaal, vall, errl, decl];
}

// ? Validaciones previas al parseo: campos vacíos, formato de variable (una letra), y que los decimales sean enteros no negativos.
// ? Devuelve true si hay error (para así cortar el flujo en process()).
function initValidations(expression, vars, vals, errs, decs) {
    if (expression.trim() == "") {
        errorSwal("Debe ingresar una función");
        return true;
    } else if (vars.length == 0) {
        errorSwal("Debe haber al menos 1 variable");
        return true;
    }

    for (let i = 0; i < vars.length; i++) {
        if (vars[i].value.trim() == "" || vals[i].value.trim() == "" || errs[i].value.trim() == "") {
            errorSwal("Todas las variables deben estar definidas, poseer un valor y un error")
            return true;
        }

        if (!/^[a-zA-Z]$/.test(vars[i].value.trim())) {
            errorSwal("Las variables deben ser una única letra (a-z o A-Z, ñ no incluida)");
            return true;
        }

        if (decs[i].value.trim() != "" && (!Number.isInteger(Number(decs[i].value)) || Number(decs[i].value) < 0)){
            errorSwal("No pueden haber decimales de redondeo negativos ni racionales");
            return true;
        }
    }
}

// ? Validaciones sobre la expresión ya parseada:
// - Sin variables duplicadas
// - Expresión matemáticamente válida para math.js
// - Sin símbolos no definidos (que no sean palabras reservadas)
// ? Devuelve true si hay error, o un array con las variables definidas pero no usadas
function intermediateValidations(variables, expression) {
    let symbols = variables.map(v => v.symbol);

    if (new Set(symbols).size !== symbols.length) {
        errorSwal("Las variables no pueden ser definidas más de una vez");
        return true;
    }

    let nodes = 0;

    try {
        nodes = math.parse(expression);
    } catch(err) {
        errorSwal("La función no es válida, puede tocar el signo ? para más información sobre el formato de la función")
        return true;
    }

    let usedVariables = [];

    nodes.traverse(function (n) {
    if (n.isSymbolNode) {
        usedVariables.push(n.name);
    }});

    usedVariables = [...new Set(usedVariables)];

    for (const variable of usedVariables) {
        if (!reservedWords.includes(variable) && !symbols.includes(variable)) {
            errorSwal(`La variable '${variable}' no fue definida`)
            return true;
        }
    }

    let unusedVariables = symbols.filter(s => !usedVariables.includes(s));

    return unusedVariables;
}

// ? Redondea number a decimals cifras y elimina ceros finales innecesarios
function formatNumber(number, decimals) {
    return Number(number.toFixed(decimals)).toString();
}

// ' -------------------------
// ' Button specific functions
// ' -------------------------

function showHelp() {
    Swal.fire({
        icon: "info",
        title: "Ayuda",
        html: `
            <h3 style="text-align:left; padding-left:15px;">Sintaxis admitida</h3>

            <ul style="text-align:left; list-style-type:disc; padding-left:30px;">
                <li>Exponentes: x^2 o y^-1</li>
                <li>Raíz cuadrada: sqrt(x) o x^(1/2)</li>
                <li>Raíz enésima: x^(1/n)</li>
                <li>Funciones trigonométricas: sin(x), cos(y), tan(z)</li>
                <li>Exponencial: exp(x) o e^x</li>
                <li>Logaritmo natural: log(x)</li>
            </ul>

            <h3 style="text-align:left; padding-left:15px">Constantes</h3>

            <ul style="text-align:left; list-style-type:disc; padding-left:30px;">
                <li>pi (3.1415926535...)</li>
                <li>e (2.71828...)</li>
            </ul>

            <h3 style="text-align:left; padding-left:15px">Recomendaciones</h3>

            <ul style="text-align:left; list-style-type:disc; padding-left:30px;">
                <li>Utilice ^ en lugar de ** para exponentes.</li>
                <li>Defina las magnitudes mediante variables simples (x, y, z, r, etc.).</li>
                <li>Si desea considerar el error de una constante, defínala como una variable.</li>
                <li>Las funciones trigonométricas utilizan radianes.</li>
            </ul>

            <h3 style="text-align:left; padding-left:15px">Ejemplo de uso</h3>
            <p style="text-align:left; padding-left:30px">Se elije raíz de 2 como variable, con 3 decimales de precisión (Cota de error de 0.0005)</p>
            <ul style="text-align:left; list-style-type:disc; padding-left:30px;">
                <li><b>Variable</b>: x</li>
                <li><b>Valor</b>: sqrt(2)</li>
                <li><b>Error</b>: 0.0005</li>
                <li><b>Decimales</b>: 3, como se redondea la raíz a 3 decimales, se anota y quedaría que el valor es 1.414</li>
            </ul>
            `
    });
}

function addVar() {
    vars.insertAdjacentHTML(
        "beforeend",
        variableHTML(
            document.getElementsByClassName("var").length
        )
    );
}

// ? Elimina la variable en el índice elem.
// ! Como el DOM no permite eliminar un elemento del medio sin romper los índices de los botones, se reconstruye todo el bloque
// ? Tras reconstruir el bloque, se reinyectan los valores guardados previamente.
function removeVar(elem) {
    const [v_vars, v_vals, v_errs, v_decs] = getVariablesValues();

    vars.innerHTML = "";

    for (let i = 0; i < v_vars.length; i++) {
        if (i === elem) continue;

        vars.innerHTML += variableHTML(document.getElementsByClassName("var").length);
    }

    const [varsDom, valsDom, errsDom, decsDom] = getVariables();

    let j = 0;

    for (let i = 0; i < v_vars.length; i++) {
        if (i === elem) {
            continue;
        }

        varsDom[j].value = v_vars[i];
        valsDom[j].value = v_vals[i];
        errsDom[j].value = v_errs[i];
        decsDom[j].value = v_decs[i];

        j++;
    }
}

// ' -------------------------
// '   Calculation functions  
// ' -------------------------

// ? Construye las dos líneas de texto que muestran el cálculo del error absoluto:
// ? una simbólica (|∂f/∂x| · Δx + ...) y una numérica con los valores evaluados.
function obtainDerivatives(derivatives, variables, maxDecimals) {
    let symbolicLine = "Δf = ";
    let numericLine = "Δf = ";
    
    for (let i = 0; i < variables.length; i++) {
        if (i > 0) {
            symbolicLine += " + ";
            numericLine += " + ";
        }
    
        symbolicLine += `|∂f/∂${variables[i].symbol}| · Δ${variables[i].symbol}`;
    
        numericLine += `${formatNumber(Math.abs(derivatives[i]), maxDecimals + 2)} · ${variables[i].error}`;
    }

    return [symbolicLine, numericLine];
}

// ? Función principal. Tiene múltiples funciones
// - Orquestar validaciones
// - Cálculo de derivadas numéricas
// - Cálculo de errores (absoluto, relativo y porcentual)
// - Muestreo del resultado.
// ? Esta función es la ejecutada al hacer click en el botón "Calcular error"
function process() {
    const [varsDom, valsDom, errsDom, decsDom] = getVariables();
    let maxDecimals = 0;
    let variables = [];

    let expression = func.value;

    // ? Si fallan las validaciones iniciales, se detiene el flujo
    if (initValidations(expression, varsDom, valsDom, errsDom, decsDom)) return;

    // ? Crea un Array de objetos, para así relacionar los símbolos, valores y errores
    for (let i = 0; i < varsDom.length; i++) {
        try {
            variables.push({
                symbol: varsDom[i].value.trim(),
                value: decsDom[i].value === "" ? Number(math.evaluate(valsDom[i].value)) : Number(math.evaluate(valsDom[i].value).toFixed(Number(decsDom[i].value))),
                error: Number(math.evaluate(errsDom[i].value))
            });
        } catch (error) {
            errorSwal("Las expresiones de las variables no son válidas");
            return;
        }
    }

    let intermediateState = intermediateValidations(variables, expression, maxDecimals);
    if (intermediateState === true) return;

    let scope = {};

    // ? Se pasa del Array de objetos a un objeto {symbol -> value}
    variables.forEach(v => {
        scope[v.symbol] = v.value;
    });

    let derivatives = [];

    // ? Determina la cantidad máxima de decimales entre todas las cotas de error, se usa esa precisión al mostrar los resultados
    variables.forEach(v => {
        let text = String(v.error);

        if (text.includes(".")) {
            let decimals = text.split(".")[1].trim();
            maxDecimals = Math.max(maxDecimals, decimals.length);
        }
    });

    try {
        // ? Derivadas parciales por diferencias centradas: (f(x+h) - f(x-h)) / (2h)
        // ? Se escala h al valor de la variable para mantener precisión relativa.
            // • Para variables de punto flotante de 64 bits, si h es demasiado pequeño respecto al valor,
            // • la suma valor + h se redondea al mismo valor, anulando la diferencia y
            // • haciendo que la derivada numérica dé cero.
        variables.forEach(v => { 
            let localH = h * Math.max(1, Math.abs(v.value));

            let plusScope = { ...scope };
            let minusScope = { ...scope };

            plusScope[v.symbol] += localH;
            minusScope[v.symbol] -= localH;

            let fPlus = math.evaluate(expression, plusScope);
            let fMinus = math.evaluate(expression, minusScope);

            let derivative = (fPlus - fMinus) / (2 * localH);

            derivatives.push(derivative);
        });

        let totalError = 0;

        // ? Se calcula la cota de error absoluto: Δf = Σ |∂f/∂xi| · Δxi
        for (let i = 0; i < variables.length; i++) {
            totalError += Math.abs(derivatives[i] * variables[i].error);
        }

        let functionValue = math.evaluate(expression, scope);

        let [symbolicLine, numericLine] = obtainDerivatives(derivatives, variables, maxDecimals);

        let swalIcon = "success";
        let swalTitl = "Resultado";

        let swalHTML = `
            <b>Valor de la función</b><br>
            f = ${functionValue.toFixed(maxDecimals + 2)}
            <hr style="margin: 10px 0px";>
            <b>Cálculo de la cota de error absoluto</b><br><br>
            ${symbolicLine}
            <br><br>
            ${numericLine}
            <br><br>
            Δf = ${totalError.toFixed(maxDecimals + 2)}
            <hr style="margin: 10px 0px";>
            <b>Cota de error relativo (ρ⁰ = |Δf/f|)</b><br><br>
            ${functionValue == 0 ? `Indefinida (f = 0)` : `ρ⁰ = ${Math.abs(totalError / functionValue).toFixed(maxDecimals + 2)}`}
            <hr style="margin: 10px 0px";>
            <b>Cota de error porcentual (δ%)</b><br><br>
            ${functionValue == 0 ? `Indefinida (f = 0)` : `δ% = ${Math.abs(totalError * 100 / functionValue).toFixed(maxDecimals)}%`}
        `;

        if (intermediateState.length > 0) {
            swalIcon = "warning";
            swalTitl = "Hay variables no utilizadas";

            swalHTML =
                (
                    intermediateState.length === 1
                    ? `La variable <b>${intermediateState[0]}</b> no fue utilizada.<br><br>`
                    : `Las variables <b>${intermediateState.join(", ")}</b> no fueron utilizadas.<br><br>`
                ) + swalHTML;
        }

        Swal.fire({
            icon: swalIcon,
            title: swalTitl,
            html: swalHTML,
            width: "800px",
            allowOutsideClick: false
        });
    } catch (err) {
        Swal.fire({
            icon: "error",
            title: "Error en la expresión",
            text: err.message,
            allowOutsideClick: false
        });
    }
}
