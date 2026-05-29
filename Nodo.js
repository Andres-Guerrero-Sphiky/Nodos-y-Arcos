
class Nodo {
    constructor(id, nombre) {
        this.id = id;
        this.nombre = nombre || id;    // si no se da nombre, se usa el id
        this.anteriorNodo = null;
        this.siguienteNodo = null;
        this.primerArco = null;
        this.ultimoArco = null;
        this.x = null;
        this.y = null;
    }

    /* Aqui se agrega un arco saliente hacia 'nodoDestino'.
       Si ya existe un arco hacia ese destino, actualiza el peso.
       y devuelve true si creó uno nuevo, false si solo actualizó. */
    agregarArco(nodoDestino, peso) {
        let actual = this.primerArco;
        while (actual !== null) {
            if (actual.destino === nodoDestino) {
                actual.peso = peso;
                return false;
            }
            actual = actual.siguienteArco;
        }
        const nuevo = new Arco(nodoDestino, peso);
        if (this.primerArco === null) {
            this.primerArco = nuevo;
            this.ultimoArco = nuevo;
        } else {
            nuevo.anteriorArco = this.ultimoArco;
            this.ultimoArco.siguienteArco = nuevo;
            this.ultimoArco = nuevo;
        }
        return true;
    }

    /* En este busca el arco saliente hacia 'nodoDestino'. Null si no existe. */
    buscarArcoHacia(nodoDestino) {
        let actual = this.primerArco;
        while (actual !== null) {
            if (actual.destino === nodoDestino) return actual;
            actual = actual.siguienteArco;
        }
        return null;
    }

    /* Elimina el arco saliente hacia 'nodoDestino'. */
    eliminarArcoHacia(nodoDestino) {
        const arco = this.buscarArcoHacia(nodoDestino);
        if (!arco) return false;
        if (arco.anteriorArco) arco.anteriorArco.siguienteArco = arco.siguienteArco;
        else                   this.primerArco = arco.siguienteArco;
        if (arco.siguienteArco) arco.siguienteArco.anteriorArco = arco.anteriorArco;
        else                    this.ultimoArco = arco.anteriorArco;
        return true;
    }

    /* Lista los arcos de este nodo como objetos sencillos. */
    listarArcos() {
        const arr = [];
        let actual = this.primerArco;
        while (actual !== null) {
            arr.push({ destino: actual.destino.id, peso: actual.peso });
            actual = actual.siguienteArco;
        }
        return arr;
    }
}
