/* esta clase es la que 
   Coordina el Grafo, la Visualizacion y los formularios HTML.
    */

const grafo = new Grafo();
let vis = null;

const COLOR_BFS = '#2563eb';
const COLOR_DFS = '#16a34a';
const COLOR_DIJ = '#9333ea';

let ultimosResultados = [];
let indiceUltimoEjemplo = -1;


/* 
   EJEMPLOS
 */
const EJEMPLOS = [
    {
        nombre: "Ejemplo del profesor",
        construir(g) {
            g.agregarNodo('A', 'Punto A');
            g.agregarNodo('B', 'Punto B');
            g.agregarNodo('C', 'Punto C');
            g.agregarNodo('D', 'Punto D');
            g.agregarNodo('E', 'Punto E');
            g.agregarNodo('G', 'Punto G (aislado)');
            g.agregarArco('A', 'B', 3);
            g.agregarArco('A', 'C', 5);
            g.agregarArco('A', 'D', 1);
            g.agregarArco('A', 'E', 1);
            g.agregarArco('B', 'A', 2);
            g.agregarArco('C', 'B', 1);
            g.agregarArco('C', 'D', 4);
            g.agregarArco('D', 'C', 2);
            g.agregarArco('E', 'A', 1);
        }
    },
    {
        nombre: "Calles del barrio (cuadrícula 3×3)",
        construir(g) {
            const ids = [['A','B','C'],['D','E','F'],['G','H','I']];
            const nombres = [
                ['Cra 1 #1','Cra 1 #2','Cra 1 #3'],
                ['Cra 2 #1','Cra 2 #2','Cra 2 #3'],
                ['Cra 3 #1','Cra 3 #2','Cra 3 #3']
            ];
            for (let r = 0; r < 3; r++)
                for (let c = 0; c < 3; c++)
                    g.agregarNodo(ids[r][c], nombres[r][c]);
            for (let r = 0; r < 3; r++)
                for (let c = 0; c < 2; c++)
                    g.agregarArco(ids[r][c], ids[r][c+1], 1 + Math.floor(Math.random()*4), true);
            for (let c = 0; c < 3; c++)
                for (let r = 0; r < 2; r++)
                    g.agregarArco(ids[r][c], ids[r+1][c], 1 + Math.floor(Math.random()*4), true);
        }
    },
    {
        nombre: "Ciudades de Colombia",
        construir(g) {
            g.agregarNodo('BOG','Bogotá');   g.agregarNodo('MED','Medellín');
            g.agregarNodo('CAL','Cali');     g.agregarNodo('PER','Pereira');
            g.agregarNodo('MAN','Manizales');g.agregarNodo('IBA','Ibagué');
            g.agregarNodo('NEI','Neiva');    g.agregarNodo('POP','Popayán');
            g.agregarNodo('TUN','Tunja');
            g.agregarArco('BOG','TUN',137,true); g.agregarArco('BOG','IBA',200,true);
            g.agregarArco('BOG','NEI',300,true); g.agregarArco('IBA','CAL',290,true);
            g.agregarArco('CAL','POP',230,true); g.agregarArco('CAL','PER',220,true);
            g.agregarArco('PER','MED',220,true); g.agregarArco('MED','BOG',415,true);
            g.agregarArco('MED','MAN',180,true); g.agregarArco('MAN','PER',50,true);
            g.agregarArco('NEI','POP',220,true);
        }
    },
    {
        nombre: "Red en estrella",
        construir(g) {
            g.agregarNodo('X','Centro');
            ['A','B','C','D','E','F','G'].forEach((id,i) => {
                g.agregarNodo(id, 'Satélite ' + id);
                g.agregarArco('X', id, i+1, true);
            });
        }
    },
    {
        nombre: "Árbol jerárquico",
        construir(g) {
            g.agregarNodo('R','Raíz');
            ['A','B','C','D','E','F','G','H','I'].forEach(id => g.agregarNodo(id, 'Hoja '+id));
            g.agregarArco('R','A',1); g.agregarArco('R','B',1); g.agregarArco('R','C',1);
            g.agregarArco('A','D',1); g.agregarArco('A','E',1);
            g.agregarArco('B','F',1);
            g.agregarArco('C','G',1); g.agregarArco('C','H',1);
            g.agregarArco('E','I',1);
        }
    },{
    
        nombre: "Sector Facatativá - Zona marcada al norte hasta Universidad",
    construir(g) {
      // Nodos: intersecciones reales del sector
      g.agregarNodo('A', 'Calle 16 × Carrera 8');
      g.agregarNodo('B', 'Calle 16 × Carrera 10');
      g.agregarNodo('C', 'Calle 14 × Carrera 8');
      g.agregarNodo('D', 'Calle 16 × Carrera 13');
      g.agregarNodo('E', 'Calle 14 × Carrera 13');
      g.agregarNodo('F', 'Calle 14 × Carrera 10');
      g.agregarNodo('G', 'Calle 12 × Carrera 8');
      g.agregarNodo('H', 'Calle 16 × Diagonal 11');
      g.agregarNodo('I', 'Calle 13 × Diagonal 11');
      g.agregarNodo('J', 'Calle 12 × Carrera 13');
      g.agregarNodo('K', 'Calle 11 × Carrera 10');
      g.agregarNodo('L', 'Calle 11b × Diagonal 11');
      g.agregarNodo('UNIV', 'Universidad (destino)');

      // Arcos con pesos en metros (distancias aproximadas)
      g.agregarArco('A', 'B', 120);
      g.agregarArco('A', 'C', 130);
      g.agregarArco('B', 'C', 175);
      g.agregarArco('B', 'D', 155);
      g.agregarArco('B', 'E', 150);
      g.agregarArco('C', 'F', 120);
      g.agregarArco('C', 'G', 120);
      g.agregarArco('D', 'E',  80);
      g.agregarArco('D', 'H', 150);
      g.agregarArco('E', 'F', 190);
      g.agregarArco('E', 'I', 160);
      g.agregarArco('F', 'G', 175);
      g.agregarArco('F', 'J', 165);
      g.agregarArco('G', 'J', 270);
      g.agregarArco('G', 'K', 150);
      g.agregarArco('H', 'I', 130);
      g.agregarArco('I', 'J', 190);
      g.agregarArco('I', 'L', 145);
      g.agregarArco('J', 'K', 195);
      g.agregarArco('J', 'L', 240);
      g.agregarArco('K', 'UNIV', 190);
      g.agregarArco('L', 'UNIV', 300);
    }
  },
    {
        nombre: "Mini metro",
        construir(g) {
            ['M1','M2','M3','M4','M5'].forEach((id,i) => g.agregarNodo(id, 'Estación '+(i+1)));
            ['N1','N2','N3'].forEach((id,i) => g.agregarNodo(id, 'Norte '+(i+1)));
            g.agregarArco('M1','M2',2,true); g.agregarArco('M2','M3',3,true);
            g.agregarArco('M3','M4',2,true); g.agregarArco('M4','M5',4,true);
            g.agregarArco('N1','M3',5,true); g.agregarArco('M3','N2',3,true);
            g.agregarArco('N2','N3',2,true); g.agregarArco('M5','N3',6,true);
        }
    }
];


/* INICIALIZACIÓN */
document.addEventListener('DOMContentLoaded', () => {
    const svg = document.getElementById('lienzo');
    vis = new Visualizacion(svg, grafo);
    vis.onSeleccionCambio = actualizarPanelEdicion;

    // Slider de velocidad de animación
    const slider = document.getElementById('velocidadAnim');
    const etiqueta = document.getElementById('velocidadValor');
    const actualizarVel = () => {
        const v = parseInt(slider.value);
        vis.setVelocidad(v);
        etiqueta.textContent = v + ' ms';
    };
    slider.addEventListener('input', actualizarVel);
    actualizarVel();   // aplicar valor inicial

    cargarEjemplo();
    window.addEventListener('resize', () => vis.redibujar());
});


/* AGREGAR / EDITAR */
function agregarNodoUI() {
    const id     = document.getElementById('nodoId').value.trim().toUpperCase();
    const nombre = document.getElementById('nodoNombre').value.trim();
    if (id === '') return mostrarMensaje('Ingresa un identificador.', 'error');
    const nuevo = grafo.agregarNodo(id, nombre || id);
    if (!nuevo) return mostrarMensaje(`El nodo "${id}" ya existe.`, 'error');
    document.getElementById('nodoId').value = '';
    document.getElementById('nodoNombre').value = '';
    mostrarMensaje(`Nodo "${id}" agregado.`, 'ok');
    vis.redibujar();
}

function agregarArcoUI() {
    const origen  = document.getElementById('arcoOrigen').value.trim().toUpperCase();
    const destino = document.getElementById('arcoDestino').value.trim().toUpperCase();
    const pesoStr = document.getElementById('arcoPeso').value.trim();
    const bidirec = document.getElementById('arcoBidireccional').checked;

    if (!origen || !destino) return mostrarMensaje('Faltan origen o destino.', 'error');
    if (origen === destino)  return mostrarMensaje('No se permiten bucles a sí mismo.', 'error');
    const peso = parseFloat(pesoStr);
    if (isNaN(peso)) return mostrarMensaje('El peso debe ser numérico.', 'error');

    grafo.agregarArco(origen, destino, peso, bidirec);
    document.getElementById('arcoOrigen').value = '';
    document.getElementById('arcoDestino').value = '';
    document.getElementById('arcoPeso').value = '1';
    document.getElementById('arcoBidireccional').checked = false;

    const flecha = bidirec ? '↔' : '→';
    mostrarMensaje(`Arco ${origen} ${flecha} ${destino} (peso ${peso}).`, 'ok');
    vis.redibujar();
}


/* EJEMPLOS / VACIAR */
function cargarEjemplo() {
    let idx;
    if (EJEMPLOS.length === 1) idx = 0;
    else {
        do { idx = Math.floor(Math.random() * EJEMPLOS.length); }
        while (idx === indiceUltimoEjemplo);
    }
    indiceUltimoEjemplo = idx;

    grafo.vaciar();
    vis._limpiarSeleccion();
    vis.limpiarCamino();
    limpiarResultadosBusqueda();
    EJEMPLOS[idx].construir(grafo);
    vis.resetVista();
    mostrarMensaje(`Cargado: ${EJEMPLOS[idx].nombre}`, 'ok');
    vis.redibujar();
}

function vaciarGrafo() {
    grafo.vaciar();
    vis._limpiarSeleccion();
    vis.limpiarCamino();
    limpiarResultadosBusqueda();
    mostrarMensaje('Grafo vaciado.', 'ok');
    vis.redibujar();
}


/* 
   BÚSQUEDA DE CAMINOS  
 */
function buscarCaminos() {
    const origen  = document.getElementById('busqOrigen').value.trim().toUpperCase();
    const destino = document.getElementById('busqDestino').value.trim().toUpperCase();
    const usarBFS = document.getElementById('usarBFS').checked;
    const usarDFS = document.getElementById('usarDFS').checked;
    const usarDIJ = document.getElementById('usarDijkstra').checked;

    if (!origen || !destino) return mostrarMensaje('Indica origen y destino.', 'error');
    if (!grafo.buscarNodo(origen))  return mostrarMensaje(`El nodo "${origen}" no existe.`, 'error');
    if (!grafo.buscarNodo(destino)) return mostrarMensaje(`El nodo "${destino}" no existe.`, 'error');
    if (!usarBFS && !usarDFS && !usarDIJ) return mostrarMensaje('Selecciona al menos un método.', 'error');

    ultimosResultados = [];
    if (usarBFS) ultimosResultados.push({ metodo:'BFS',      resultado: grafo.bfs(origen,destino),      color: COLOR_BFS });
    if (usarDFS) ultimosResultados.push({ metodo:'DFS',      resultado: grafo.dfs(origen,destino),      color: COLOR_DFS });
    if (usarDIJ) ultimosResultados.push({ metodo:'Dijkstra', resultado: grafo.dijkstra(origen,destino), color: COLOR_DIJ });

    renderResultadosBusqueda();
    vis.limpiarCamino();
}

function renderResultadosBusqueda() {
    const cont = document.getElementById('resultados-busqueda');
    if (ultimosResultados.length === 0) { cont.innerHTML = ''; return; }

    let html = '';
    ultimosResultados.forEach((r, i) => {
        const claseMet = r.metodo === 'BFS' ? 'bfs' : r.metodo === 'DFS' ? 'dfs' : 'dij';
        if (!r.resultado) {
            html += `
                <div class="resultado vacio">
                    <span class="badge ${claseMet}">${r.metodo}</span>
                    <span class="resultado-texto">sin camino</span>
                </div>`;
        } else {
            const ids = r.resultado.ids.join(' → ');
            const orden = r.resultado.ordenVisita.map(n => n.id).join(' → ');
            html += `
                <div class="resultado" onclick="mostrarCamino(${i})">
                    <div class="resultado-fila">
                        <span class="badge ${claseMet}">${r.metodo}</span>
                        <span class="resultado-meta">${r.resultado.cantidadArcos} arcos · peso ${r.resultado.pesoTotal}</span>
                    </div>
                    <div class="resultado-linea">
                        <span class="etiqueta-linea">camino:</span>
                        <span class="resultado-camino">${escaparHTML(ids)}</span>
                    </div>
                    <div class="resultado-linea">
                        <span class="etiqueta-linea">recorrido:</span>
                        <span class="resultado-orden">${escaparHTML(orden)}</span>
                    </div>
                    <div class="resultado-hint">↶ click para animar</div>
                </div>`;
        }
    });
    cont.innerHTML = html;
}

function mostrarCamino(indice) {
    const r = ultimosResultados[indice];
    if (!r || !r.resultado) return;
    vis.animarResultado(r.resultado, r.color);
    mostrarMensaje(`${r.metodo}: ${r.resultado.ids.join(' → ')}`, 'ok');
    document.querySelectorAll('.resultado').forEach((el, i) => {
        el.classList.toggle('activo', i === indice);
    });
}

function limpiarResultadosBusqueda() {
    ultimosResultados = [];
    document.getElementById('resultados-busqueda').innerHTML = '';
}


/* 
   PANEL DE EDICIÓN
 */
function actualizarPanelEdicion() {
    const cont = document.getElementById('panel-edicion');
    if (vis.nodoSeleccionado) {
        const n = vis.nodoSeleccionado;
        const grado = n.listarArcos().length;
        cont.innerHTML = `
            <h3>Nodo: <span class="chip">${escaparHTML(n.id)}</span></h3>
            <div class="meta">Nombre: ${escaparHTML(n.nombre)} · Salidas: ${grado}</div>
            <label class="campo">
                <span>ID:</span>
                <input type="text" id="edicionId" value="${escaparHTML(n.id)}" maxlength="3">
            </label>
            <label class="campo">
                <span>Nombre:</span>
                <input type="text" id="edicionNombre" value="${escaparHTML(n.nombre)}">
            </label>
            <button onclick="renombrarSeleccionado()">Guardar cambios</button>
            <hr>
            <button class="peligro" onclick="eliminarNodoSeleccionado()">Eliminar nodo</button>
        `;
    } else if (vis.arcoSeleccionado) {
        const { origen, destino } = vis.arcoSeleccionado;
        const arco = origen.buscarArcoHacia(destino);
        if (!arco) { cont.innerHTML = mensajeSinSeleccion(); return; }
        cont.innerHTML = `
            <h3>Arco: <span class="chip">${escaparHTML(origen.id)}</span> → <span class="chip">${escaparHTML(destino.id)}</span></h3>
            <label class="campo">
                <span>Peso:</span>
                <input type="number" id="edicionPeso" value="${arco.peso}" step="any">
            </label>
            <button onclick="actualizarPesoSeleccionado()">Actualizar peso</button>
            <hr>
            <button class="peligro" onclick="eliminarArcoSeleccionado()">Eliminar arco</button>
        `;
    } else {
        cont.innerHTML = mensajeSinSeleccion();
    }
}

function mensajeSinSeleccion() {
    return `<p class="hint">Click sobre un <b>nodo</b> o un <b>arco</b> del lienzo para editarlo. Arrastra para mover.</p>`;
}

function renombrarSeleccionado() {
    if (!vis.nodoSeleccionado) return;
    const nuevoId     = document.getElementById('edicionId').value;
    const nuevoNombre = document.getElementById('edicionNombre').value;
    const ok = grafo.renombrarNodo(vis.nodoSeleccionado.id, nuevoId, nuevoNombre);
    if (!ok) return mostrarMensaje('No se pudo actualizar (ID inválido o ya existe).', 'error');
    mostrarMensaje('Nodo actualizado.', 'ok');
    vis.redibujar();
    actualizarPanelEdicion();
}

function eliminarNodoSeleccionado() {
    if (!vis.nodoSeleccionado) return;
    const id = vis.nodoSeleccionado.id;
    grafo.eliminarNodo(id);
    vis.nodoSeleccionado = null;
    vis.limpiarCamino();
    limpiarResultadosBusqueda();
    mostrarMensaje(`Nodo "${id}" eliminado.`, 'ok');
    vis.redibujar();
    actualizarPanelEdicion();
}

function actualizarPesoSeleccionado() {
    if (!vis.arcoSeleccionado) return;
    const peso = parseFloat(document.getElementById('edicionPeso').value);
    if (isNaN(peso)) return mostrarMensaje('Peso inválido.', 'error');
    const { origen, destino } = vis.arcoSeleccionado;
    grafo.actualizarPesoArco(origen.id, destino.id, peso);
    mostrarMensaje(`Peso actualizado a ${peso}.`, 'ok');
    vis.redibujar();
}

function eliminarArcoSeleccionado() {
    if (!vis.arcoSeleccionado) return;
    const { origen, destino } = vis.arcoSeleccionado;
    grafo.eliminarArco(origen.id, destino.id);
    vis.arcoSeleccionado = null;
    vis.limpiarCamino();
    mostrarMensaje(`Arco ${origen.id} → ${destino.id} eliminado.`, 'ok');
    vis.redibujar();
    actualizarPanelEdicion();
}


/*  PANEL / ZOOM / UTILIDADES */
function ocultarPanel() {
    document.getElementById('panel').classList.add('oculto');
    document.getElementById('btn-mostrar-panel').classList.add('visible');
}
function mostrarPanel() {
    document.getElementById('panel').classList.remove('oculto');
    document.getElementById('btn-mostrar-panel').classList.remove('visible');
}

function zoomMas()   { vis.zoomMas(); }
function zoomMenos() { vis.zoomMenos(); }
function resetVista(){ vis.resetVista(); }

function mostrarMensaje(texto, tipo) {
    const m = document.getElementById('mensaje');
    m.textContent = texto;
    m.className = 'mensaje ' + tipo;
    clearTimeout(mostrarMensaje._t);
    mostrarMensaje._t = setTimeout(() => {
        m.textContent = '';
        m.className = 'mensaje';
    }, 2800);
}

function escaparHTML(s) {
    return String(s).replace(/[&<>"']/g, c => (
        { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]
    ));
}
