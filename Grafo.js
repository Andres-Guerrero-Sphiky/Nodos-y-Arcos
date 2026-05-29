
class Grafo {
    constructor() {
        this.primerNodo = null;
        this.ultimoNodo = null;
    }

    /* Crea un Nodo con id y nombre. Si el id ya existe, no hace nada. */
    agregarNodo(id, nombre) {
        if (this.buscarNodo(id) !== null) return null;
        const nuevo = new Nodo(id, nombre);
        if (this.primerNodo === null) {
            this.primerNodo = nuevo;
            this.ultimoNodo = nuevo;
        } else {
            nuevo.anteriorNodo = this.ultimoNodo;
            this.ultimoNodo.siguienteNodo = nuevo;
            this.ultimoNodo = nuevo;
        }
        return nuevo;
    }

    /* Este crea un arco origen->destino con peso. Si los nodos no
       existen, los crea (con nombre = id). Si bidireccional,
       también crea el arco de retorno. */
    agregarArco(idOrigen, idDestino, peso, bidireccional = false) {
        const origen  = this.buscarNodo(idOrigen)  || this.agregarNodo(idOrigen,  idOrigen);
        const destino = this.buscarNodo(idDestino) || this.agregarNodo(idDestino, idDestino);
        origen.agregarArco(destino, peso);
        if (bidireccional) destino.agregarArco(origen, peso);
    }

    /* Devuelve una representación textual del grafo: la lista
       de adyacencia de cada nodo. */
    mostrarGrafo() {
        const lineas = [];
        this.forEachNodo(nodo => {
            const arcos = nodo.listarArcos();
            const cab = `${nodo.id} (${nodo.nombre})`;
            if (arcos.length === 0) {
                lineas.push(`${cab}: sin conexiones`);
            } else {
                const lista = arcos.map(a => `${a.destino}[${a.peso}]`).join(', ');
                lineas.push(`${cab} -> ${lista}`);
            }
        });
        return lineas.join('\n');
    }


    /* CONSULTAS Y EDICIÓN */

    buscarNodo(id) {
        let actual = this.primerNodo;
        while (actual !== null) {
            if (actual.id === id) return actual;
            actual = actual.siguienteNodo;
        }
        return null;
    }

    eliminarNodo(id) {
        const nodo = this.buscarNodo(id);
        if (!nodo) return false;
        let actual = this.primerNodo;
        while (actual !== null) {
            if (actual !== nodo) actual.eliminarArcoHacia(nodo);
            actual = actual.siguienteNodo;
        }
        if (nodo.anteriorNodo) nodo.anteriorNodo.siguienteNodo = nodo.siguienteNodo;
        else                   this.primerNodo = nodo.siguienteNodo;
        if (nodo.siguienteNodo) nodo.siguienteNodo.anteriorNodo = nodo.anteriorNodo;
        else                    this.ultimoNodo = nodo.anteriorNodo;
        return true;
    }

    eliminarArco(idOrigen, idDestino) {
        const origen = this.buscarNodo(idOrigen);
        if (!origen) return false;
        const destino = this.buscarNodo(idDestino);
        if (!destino) return false;
        return origen.eliminarArcoHacia(destino);
    }

    renombrarNodo(idViejo, idNuevo, nombreNuevo) {
        idNuevo = idNuevo.trim().toUpperCase();
        if (idNuevo === '') return false;
        const nodo = this.buscarNodo(idViejo);
        if (!nodo) return false;
        if (idViejo !== idNuevo) {
            if (this.buscarNodo(idNuevo)) return false;
            nodo.id = idNuevo;
        }
        if (nombreNuevo !== undefined && nombreNuevo !== null) {
            nodo.nombre = nombreNuevo.trim() || nodo.id;
        }
        return true;
    }

    actualizarPesoArco(idOrigen, idDestino, peso) {
        const origen = this.buscarNodo(idOrigen);
        if (!origen) return false;
        const destino = this.buscarNodo(idDestino);
        if (!destino) return false;
        const arco = origen.buscarArcoHacia(destino);
        if (!arco) return false;
        arco.peso = peso;
        return true;
    }

    contarNodos() {
        let n = 0; let a = this.primerNodo;
        while (a !== null) { n++; a = a.siguienteNodo; }
        return n;
    }
    contarArcos() {
        let n = 0; let a = this.primerNodo;
        while (a !== null) {
            let b = a.primerArco;
            while (b !== null) { n++; b = b.siguienteArco; }
            a = a.siguienteNodo;
        }
        return n;
    }

    vaciar() {
        this.primerNodo = null;
        this.ultimoNodo = null;
    }

    forEachNodo(callback) {
        let actual = this.primerNodo;
        while (actual !== null) {
            callback(actual);
            actual = actual.siguienteNodo;
        }
    }


    /* 
       ALGORITMOS DE BÚSQUEDA  (Bonificación 1)

       Cada uno devuelve:
         camino:        nodos del camino encontrado
         ids:           ids como strings
         pesoTotal:     suma de pesos del camino
         cantidadArcos: número de arcos del camino
         ordenVisita:   nodos en el ORDEN en que fueron visitados
         arcosVisita:   arcos usados para visitar cada nodo
                        (en paralelo a ordenVisita; null para el
                        nodo origen)
     */

    _calcularPesoCamino(camino) {
        let total = 0;
        for (let i = 0; i < camino.length - 1; i++) {
            const arco = camino[i].buscarArcoHacia(camino[i + 1]);
            if (arco) total += arco.peso;
        }
        return total;
    }

    _resultado(camino, ordenVisita, arcosVisita) {
        if (!camino) return null;
        return {
            camino,
            ids: camino.map(n => n.id),
            pesoTotal: this._calcularPesoCamino(camino),
            cantidadArcos: camino.length - 1,
            ordenVisita: ordenVisita || [],
            arcosVisita: arcosVisita || []
        };
    }

    _reconstruir(padre, origen, destino) {
        const camino = [];
        let n = destino;
        while (n) {
            camino.unshift(n);
            if (n === origen) break;
            n = padre.get(n);
        }
        return camino;
    }

    /*  BFS: Búsqueda en Anchura  */
    bfs(idOrigen, idDestino) {
        const origen  = this.buscarNodo(idOrigen);
        const destino = this.buscarNodo(idDestino);
        if (!origen || !destino) return null;

        const ordenVisita = [origen];
        const arcosVisita = [null];                  // origen no tiene arco de entrada
        if (origen === destino) return this._resultado([origen], ordenVisita, arcosVisita);

        const cola = [origen];
        const visitado = new Set([origen]);
        const padre = new Map();

        while (cola.length > 0) {
            const actual = cola.shift();
            let arco = actual.primerArco;
            while (arco !== null) {
                const vecino = arco.destino;
                if (!visitado.has(vecino)) {
                    visitado.add(vecino);
                    ordenVisita.push(vecino);
                    arcosVisita.push({ origen: actual, destino: vecino });
                    padre.set(vecino, actual);
                    if (vecino === destino) {
                        return this._resultado(
                            this._reconstruir(padre, origen, destino),
                            ordenVisita, arcosVisita
                        );
                    }
                    cola.push(vecino);
                }
                arco = arco.siguienteArco;
            }
        }
        return null;
    }

    /*  DFS: Búsqueda en Profundidad  */
    dfs(idOrigen, idDestino) {
        const origen  = this.buscarNodo(idOrigen);
        const destino = this.buscarNodo(idDestino);
        if (!origen || !destino) return null;

        const ordenVisita = [];
        const arcosVisita = [];
        if (origen === destino) {
            ordenVisita.push(origen);
            arcosVisita.push(null);
            return this._resultado([origen], ordenVisita, arcosVisita);
        }

        const visitado = new Set();
        const camino = [];

        const buscar = (nodo, desde) => {
            visitado.add(nodo);
            ordenVisita.push(nodo);
            arcosVisita.push(desde ? { origen: desde, destino: nodo } : null);
            camino.push(nodo);
            if (nodo === destino) return true;
            let arco = nodo.primerArco;
            while (arco !== null) {
                if (!visitado.has(arco.destino)) {
                    if (buscar(arco.destino, nodo)) return true;
                }
                arco = arco.siguienteArco;
            }
            camino.pop();                               
            return false;
        };

        if (buscar(origen, null)) {
            return this._resultado(camino.slice(), ordenVisita, arcosVisita);
        }
        return null;
    }

    /* DIJKSTRA  */
    dijkstra(idOrigen, idDestino) {
        const origen  = this.buscarNodo(idOrigen);
        const destino = this.buscarNodo(idDestino);
        if (!origen || !destino) return null;

        const ordenVisita = [];
        const arcosVisita = [];
        if (origen === destino) {
            ordenVisita.push(origen);
            arcosVisita.push(null);
            return this._resultado([origen], ordenVisita, arcosVisita);
        }

        const dist  = new Map();
        const padre = new Map();
        const noVisitados = [];

        this.forEachNodo(n => {
            dist.set(n, Infinity);
            noVisitados.push(n);
        });
        dist.set(origen, 0);

        while (noVisitados.length > 0) {
            let idxMin = 0;
            for (let i = 1; i < noVisitados.length; i++) {
                if (dist.get(noVisitados[i]) < dist.get(noVisitados[idxMin])) idxMin = i;
            }
            const actual = noVisitados.splice(idxMin, 1)[0];
            if (dist.get(actual) === Infinity) break;

            const padreActual = padre.get(actual);
            ordenVisita.push(actual);
            arcosVisita.push(padreActual ? { origen: padreActual, destino: actual } : null);

            if (actual === destino) {
                return this._resultado(
                    this._reconstruir(padre, origen, destino),
                    ordenVisita, arcosVisita
                );
            }

            let arco = actual.primerArco;
            while (arco !== null) {
                if (arco.peso < 0) return null;
                const nueva = dist.get(actual) + arco.peso;
                if (nueva < dist.get(arco.destino)) {
                    dist.set(arco.destino, nueva);
                    padre.set(arco.destino, actual);
                }
                arco = arco.siguienteArco;
            }
        }
        return null;
    }
}
