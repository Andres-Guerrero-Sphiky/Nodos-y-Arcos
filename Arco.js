
class Arco {
    constructor(destino, peso) {
        this.destino = destino;      
        this.peso = peso;              
        this.anteriorArco = null;      // arco anterior (mismo nodo origen)
        this.siguienteArco = null;     // arco siguiente (mismo nodo origen)
    }
}
