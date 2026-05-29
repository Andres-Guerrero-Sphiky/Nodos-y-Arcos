/* ============================================================
   CLASE VISUALIZACION
   ------------------------------------------------------------
   Dibuja el grafo en SVG y maneja:
     - Arrastrar nodos
     - Zoom (rueda y botones)
     - Pan (arrastrar el fondo)
     - Selección de nodo/arco
     - Animación en DOS FASES:
         FASE 1 (exploración): nodos Y arcos que el algoritmo
                 recorrió, en AMARILLO (color genérico).
         FASE 2 (camino final): nodos Y arcos del camino
                 elegido, con el COLOR DEL ALGORITMO.
     - Velocidad de animación configurable.
   ============================================================ */

class Visualizacion {
    constructor(svgElement, grafo) {
        this.svg = svgElement;
        this.grafo = grafo;
        this.NS = 'http://www.w3.org/2000/svg';
        this.RADIO_NODO = 26;

        // Interacción
        this.nodoSeleccionado = null;
        this.arcoSeleccionado = null;
        this.arrastrandoNodo = null;
        this.offsetArrastre = { dx: 0, dy: 0 };
        this.seMovio = false;

        // Pan
        this.paneando = false;
        this.panInicio = null;
        this.panInicialOffset = null;

        // Zoom y pan
        this.zoom = 1;
        this.panX = 0;
        this.panY = 0;
        this.ZOOM_MIN = 0.2;
        this.ZOOM_MAX = 4;

        // Resaltado de búsqueda
        this.nodosExploracion = [];   // [Nodo]  -- siempre amarillo
        this.arcosExploracion = [];   // [{origen, destino}]
        this.arcosCamino = [];        // [{origen, destino, color}] -- color por método
        this.timersAnim = [];

        // Velocidad (ms entre cada paso de la animación)
        this.velocidadAnim = 200;
        this.COLOR_EXPL = '#eab308';  // amarillo dorado

        this.onSeleccionCambio = null;

        this._setupSVG();
        this._setupEventos();
    }

    /* ========== Configuración inicial ========== */
    _setupSVG() {
        const defs = document.createElementNS(this.NS, 'defs');
        defs.innerHTML = `
            <marker id="flecha" viewBox="0 0 10 10" refX="9" refY="5"
                    markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 Z" fill="#1c1917"/>
            </marker>
            <marker id="flecha-sel" viewBox="0 0 10 10" refX="9" refY="5"
                    markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 Z" fill="#dc2626"/>
            </marker>
            <marker id="flecha-expl" viewBox="0 0 10 10" refX="9" refY="5"
                    markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 Z" fill="#eab308"/>
            </marker>
            <marker id="flecha-bfs" viewBox="0 0 10 10" refX="9" refY="5"
                    markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 Z" fill="#2563eb"/>
            </marker>
            <marker id="flecha-dfs" viewBox="0 0 10 10" refX="9" refY="5"
                    markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 Z" fill="#16a34a"/>
            </marker>
            <marker id="flecha-dij" viewBox="0 0 10 10" refX="9" refY="5"
                    markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 Z" fill="#9333ea"/>
            </marker>
        `;
        this.svg.appendChild(defs);

        this.viewport = document.createElementNS(this.NS, 'g');
        this.viewport.setAttribute('id', 'viewport');
        this.svg.appendChild(this.viewport);

        this.capaArcos = document.createElementNS(this.NS, 'g');
        this.capaNodos = document.createElementNS(this.NS, 'g');
        this.viewport.appendChild(this.capaArcos);
        this.viewport.appendChild(this.capaNodos);

        this._actualizarTransform();
    }

    _setupEventos() {
        this.svg.addEventListener('mousedown', e => this._mousedownLienzo(e));
        this.svg.addEventListener('mousemove', e => this._mousemoveLienzo(e));
        this.svg.addEventListener('mouseup',   e => this._mouseupLienzo(e));
        this.svg.addEventListener('mouseleave',e => this._mouseupLienzo(e));
        this.svg.addEventListener('wheel',     e => this._wheel(e), { passive: false });
    }


    /* ========== Velocidad ========== */
    setVelocidad(ms) {
        this.velocidadAnim = Math.max(20, Math.min(2000, ms));
    }


    /* ========== Zoom y pan ========== */
    _actualizarTransform() {
        this.viewport.setAttribute('transform',
            `translate(${this.panX} ${this.panY}) scale(${this.zoom})`);
    }
    _wheel(e) {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
        this.zoomEnPunto(factor, e.clientX, e.clientY);
    }
    zoomEnPunto(factor, clienteX, clienteY) {
        const s = this._puntoEnSVG(clienteX, clienteY);
        const nuevoZoom = Math.max(this.ZOOM_MIN, Math.min(this.ZOOM_MAX, this.zoom * factor));
        const ratio = nuevoZoom / this.zoom;
        this.panX = s.x - (s.x - this.panX) * ratio;
        this.panY = s.y - (s.y - this.panY) * ratio;
        this.zoom = nuevoZoom;
        this._actualizarTransform();
    }
    zoomMas()   { const r=this.svg.getBoundingClientRect(); this.zoomEnPunto(1.2, r.left+r.width/2, r.top+r.height/2); }
    zoomMenos() { const r=this.svg.getBoundingClientRect(); this.zoomEnPunto(1/1.2, r.left+r.width/2, r.top+r.height/2); }
    resetVista(){ this.zoom = 1; this.panX = 0; this.panY = 0; this._actualizarTransform(); }

    _puntoEnSVG(cx, cy) {
        const p = this.svg.createSVGPoint();
        p.x = cx; p.y = cy;
        return p.matrixTransform(this.svg.getScreenCTM().inverse());
    }
    _puntoEnViewport(cx, cy) {
        const p = this.svg.createSVGPoint();
        p.x = cx; p.y = cy;
        return p.matrixTransform(this.viewport.getScreenCTM().inverse());
    }


    /* ========== Posicionamiento y dibujo ========== */
    posicionarPendientes() {
        const rect = this.svg.getBoundingClientRect();
        const cx = rect.width  / 2;
        const cy = rect.height / 2;
        const radio = Math.min(rect.width, rect.height) * 0.32;

        const pendientes = [];
        this.grafo.forEachNodo(n => {
            if (n.x === null || n.y === null) pendientes.push(n);
        });
        if (pendientes.length === 0) return;

        const total = this.grafo.contarNodos();
        const yaColocados = total - pendientes.length;
        pendientes.forEach((nodo, i) => {
            const ang = ((yaColocados + i) / Math.max(total, 1)) * 2 * Math.PI - Math.PI / 2;
            nodo.x = cx + radio * Math.cos(ang);
            nodo.y = cy + radio * Math.sin(ang);
        });
    }

    redibujar() {
        this.posicionarPendientes();
        this.capaArcos.innerHTML = '';
        this.capaNodos.innerHTML = '';

        this.grafo.forEachNodo(origen => {
            let a = origen.primerArco;
            while (a !== null) {
                this._dibujarArco(origen, a);
                a = a.siguienteArco;
            }
        });
        this.grafo.forEachNodo(n => this._dibujarNodo(n));
    }

    _colorMarker(color) {
        if (color === '#2563eb') return 'flecha-bfs';
        if (color === '#16a34a') return 'flecha-dfs';
        if (color === '#9333ea') return 'flecha-dij';
        if (color === '#eab308') return 'flecha-expl';
        return 'flecha';
    }

    _nodoEnCamino(nodo) {
        for (const a of this.arcosCamino) {
            if (a.origen === nodo || a.destino === nodo) return a.color;
        }
        return null;
    }
    _nodoEnExploracion(nodo) {
        return this.nodosExploracion.includes(nodo);
    }
    _esArcoEnCamino(origen, destino) {
        return this.arcosCamino.find(r => r.origen === origen && r.destino === destino);
    }
    _esArcoEnExploracion(origen, destino) {
        return this.arcosExploracion.some(a => a.origen === origen && a.destino === destino);
    }

    _dibujarArco(origen, arco) {
        const destino = arco.destino;
        const dx = destino.x - origen.x;
        const dy = destino.y - origen.y;
        const dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist, uy = dy / dist;
        const px = -uy, py = ux;

        const hayRetorno = destino.buscarArcoHacia(origen) !== null;
        let curvatura = hayRetorno ? 28 : 0;
        if (hayRetorno && origen.id > destino.id) curvatura = -curvatura;

        const mx = (origen.x + destino.x) / 2;
        const my = (origen.y + destino.y) / 2;
        const cx = mx + px * curvatura;
        const cy = my + py * curvatura;

        const tdx = destino.x - cx, tdy = destino.y - cy;
        const tdist = Math.hypot(tdx, tdy) || 1;
        const endX = destino.x - (tdx / tdist) * (this.RADIO_NODO + 3);
        const endY = destino.y - (tdy / tdist) * (this.RADIO_NODO + 3);

        const sdx = cx - origen.x, sdy = cy - origen.y;
        const sdist = Math.hypot(sdx, sdy) || 1;
        const startX = origen.x + (sdx / sdist) * this.RADIO_NODO;
        const startY = origen.y + (sdy / sdist) * this.RADIO_NODO;

        const d = `M ${startX} ${startY} Q ${cx} ${cy} ${endX} ${endY}`;

        const seleccionado = this._esArcoSeleccionado(origen, destino);
        const resaltado    = this._esArcoEnCamino(origen, destino);
        const explorado    = this._esArcoEnExploracion(origen, destino);

        // Prioridad: camino final > seleccionado > explorado > normal
        let color, ancho, marker, drawShadow = false;
        if (resaltado) {
            color = resaltado.color; ancho = 4;
            marker = `url(#${this._colorMarker(resaltado.color)})`;
            drawShadow = true;
        } else if (seleccionado) {
            color = '#dc2626'; ancho = 2.5; marker = 'url(#flecha-sel)';
        } else if (explorado) {
            color = this.COLOR_EXPL; ancho = 2.5;
            marker = 'url(#flecha-expl)';
        } else {
            color = '#1c1917'; ancho = 1.6; marker = 'url(#flecha)';
        }

        const path = document.createElementNS(this.NS, 'path');
        path.setAttribute('d', d);
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', color);
        path.setAttribute('stroke-width', ancho);
        path.setAttribute('marker-end', marker);
        path.setAttribute('class', 'arco');
        if (drawShadow) {
            path.setAttribute('stroke-linecap', 'round');
            path.style.filter = `drop-shadow(0 0 6px ${color}80)`;
        }
        this.capaArcos.appendChild(path);

        // Hitbox transparente más gruesa para facilitar el click
        const hitbox = document.createElementNS(this.NS, 'path');
        hitbox.setAttribute('d', d);
        hitbox.setAttribute('fill', 'none');
        hitbox.setAttribute('stroke', 'transparent');
        hitbox.setAttribute('stroke-width', 14);
        hitbox.style.cursor = 'pointer';
        hitbox.addEventListener('mousedown', e => {
            e.stopPropagation();
            this._seleccionarArco(origen, destino);
        });
        this.capaArcos.appendChild(hitbox);

        // Etiqueta de peso
        const lx = mx + px * (curvatura !== 0 ? curvatura * 0.55 : -16);
        const ly = my + py * (curvatura !== 0 ? curvatura * 0.55 : -16);
        const pesoTxt = String(arco.peso);
        const anchoCaja = Math.max(22, 12 + pesoTxt.length * 7);

        const grupoPeso = document.createElementNS(this.NS, 'g');
        grupoPeso.setAttribute('class', 'etiqueta-peso');
        grupoPeso.style.cursor = 'pointer';
        grupoPeso.addEventListener('mousedown', e => {
            e.stopPropagation();
            this._seleccionarArco(origen, destino);
        });

        // Borde de la cajita según estado
        const bordeColor = resaltado ? resaltado.color
                         : seleccionado ? '#dc2626'
                         : explorado ? this.COLOR_EXPL
                         : '#d6d3d1';
        const rect = document.createElementNS(this.NS, 'rect');
        rect.setAttribute('x', lx - anchoCaja / 2);
        rect.setAttribute('y', ly - 10);
        rect.setAttribute('width', anchoCaja);
        rect.setAttribute('height', 20);
        rect.setAttribute('rx', 10);
        rect.setAttribute('fill', '#ffffff');
        rect.setAttribute('stroke', bordeColor);
        rect.setAttribute('stroke-width', (resaltado || explorado) ? 1.5 : 1);
        grupoPeso.appendChild(rect);

        const textColor = resaltado ? resaltado.color
                        : seleccionado ? '#dc2626'
                        : explorado ? '#854d0e'
                        : '#44403c';
        const text = document.createElementNS(this.NS, 'text');
        text.setAttribute('x', lx);
        text.setAttribute('y', ly + 4);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('font-family', 'JetBrains Mono, monospace');
        text.setAttribute('font-size', '12');
        text.setAttribute('font-weight', '600');
        text.setAttribute('fill', textColor);
        text.textContent = pesoTxt;
        grupoPeso.appendChild(text);

        this.capaArcos.appendChild(grupoPeso);
    }

    _dibujarNodo(nodo) {
        const colorCamino = this._nodoEnCamino(nodo);
        const enExpl      = this._nodoEnExploracion(nodo);
        const seleccionado = (nodo === this.nodoSeleccionado);

        // Prioridad: seleccionado > camino > explorado > normal
        let relleno, borde, texto;
        if (seleccionado) {
            relleno = '#dc2626'; borde = '#7f1d1d'; texto = '#ffffff';
        } else if (colorCamino) {
            relleno = colorCamino; borde = colorCamino; texto = '#ffffff';
        } else if (enExpl) {
            relleno = '#fef9c3'; borde = this.COLOR_EXPL; texto = '#854d0e';
        } else {
            relleno = '#ffffff'; borde = '#1c1917';   texto = '#1c1917';
        }

        const g = document.createElementNS(this.NS, 'g');
        g.setAttribute('class', 'nodo');
        g.setAttribute('transform', `translate(${nodo.x}, ${nodo.y})`);
        g.style.cursor = 'grab';

        const sombra = document.createElementNS(this.NS, 'circle');
        sombra.setAttribute('r', this.RADIO_NODO);
        sombra.setAttribute('cx', 0); sombra.setAttribute('cy', 2);
        sombra.setAttribute('fill', 'rgba(0,0,0,0.10)');
        g.appendChild(sombra);

        const c = document.createElementNS(this.NS, 'circle');
        c.setAttribute('r', this.RADIO_NODO);
        c.setAttribute('fill', relleno);
        c.setAttribute('stroke', borde);
        c.setAttribute('stroke-width', (colorCamino || enExpl) ? 3 : 2.5);
        g.appendChild(c);
        if (colorCamino) {
            c.style.filter = `drop-shadow(0 0 6px ${colorCamino}80)`;
        }

        const tId = document.createElementNS(this.NS, 'text');
        tId.setAttribute('text-anchor', 'middle');
        tId.setAttribute('y', 5);
        tId.setAttribute('font-family', 'JetBrains Mono, monospace');
        tId.setAttribute('font-size', '15');
        tId.setAttribute('font-weight', '700');
        tId.setAttribute('fill', texto);
        tId.style.userSelect = 'none';
        tId.style.pointerEvents = 'none';
        tId.textContent = nodo.id;
        g.appendChild(tId);

        // Nombre debajo (si es distinto del id)
        if (nodo.nombre && nodo.nombre !== nodo.id) {
            const aprox = nodo.nombre.length * 6.5 + 10;
            const fondo = document.createElementNS(this.NS, 'rect');
            fondo.setAttribute('x', -aprox / 2);
            fondo.setAttribute('y', this.RADIO_NODO + 4);
            fondo.setAttribute('width', aprox);
            fondo.setAttribute('height', 16);
            fondo.setAttribute('rx', 4);
            fondo.setAttribute('fill', 'rgba(255,255,255,0.85)');
            g.appendChild(fondo);

            const tNombre = document.createElementNS(this.NS, 'text');
            tNombre.setAttribute('text-anchor', 'middle');
            tNombre.setAttribute('y', this.RADIO_NODO + 16);
            tNombre.setAttribute('font-family', 'Manrope, sans-serif');
            tNombre.setAttribute('font-size', '11');
            tNombre.setAttribute('font-weight', '600');
            tNombre.setAttribute('fill', '#44403c');
            tNombre.style.userSelect = 'none';
            tNombre.style.pointerEvents = 'none';
            tNombre.textContent = nodo.nombre;
            g.appendChild(tNombre);
        }

        g.addEventListener('mousedown', e => {
            e.stopPropagation();
            this._iniciarArrastre(nodo, e);
        });

        this.capaNodos.appendChild(g);
    }


    /* ========== Drag de nodo ========== */
    _iniciarArrastre(nodo, evento) {
        const pt = this._puntoEnViewport(evento.clientX, evento.clientY);
        this.arrastrandoNodo = nodo;
        this.offsetArrastre.dx = pt.x - nodo.x;
        this.offsetArrastre.dy = pt.y - nodo.y;
        this.seMovio = false;
    }


    /* ========== Eventos del lienzo ========== */
    _mousedownLienzo(e) {
        if (e.target === this.svg) {
            this.paneando = true;
            this.panInicio = { x: e.clientX, y: e.clientY };
            this.panInicialOffset = { panX: this.panX, panY: this.panY };
            this.seMovio = false;
        }
    }
    _mousemoveLienzo(e) {
        if (this.arrastrandoNodo) {
            const pt = this._puntoEnViewport(e.clientX, e.clientY);
            this.arrastrandoNodo.x = pt.x - this.offsetArrastre.dx;
            this.arrastrandoNodo.y = pt.y - this.offsetArrastre.dy;
            this.seMovio = true;
            this.redibujar();
            return;
        }
        if (this.paneando) {
            const dx = e.clientX - this.panInicio.x;
            const dy = e.clientY - this.panInicio.y;
            if (Math.abs(dx) > 3 || Math.abs(dy) > 3) this.seMovio = true;
            this.panX = this.panInicialOffset.panX + dx;
            this.panY = this.panInicialOffset.panY + dy;
            this._actualizarTransform();
            this.svg.style.cursor = 'grabbing';
        }
    }
    _mouseupLienzo(e) {
        if (this.arrastrandoNodo) {
            if (!this.seMovio) this._seleccionarNodo(this.arrastrandoNodo);
            this.arrastrandoNodo = null;
        }
        if (this.paneando) {
            if (!this.seMovio) this._limpiarSeleccion();
            this.paneando = false;
            this.svg.style.cursor = 'default';
        }
    }


    /* ========== Selección ========== */
    _seleccionarNodo(nodo) {
        this.nodoSeleccionado = nodo;
        this.arcoSeleccionado = null;
        this.redibujar();
        if (this.onSeleccionCambio) this.onSeleccionCambio();
    }
    _seleccionarArco(origen, destino) {
        this.nodoSeleccionado = null;
        this.arcoSeleccionado = { origen, destino };
        this.redibujar();
        if (this.onSeleccionCambio) this.onSeleccionCambio();
    }
    _limpiarSeleccion() {
        if (this.nodoSeleccionado || this.arcoSeleccionado) {
            this.nodoSeleccionado = null;
            this.arcoSeleccionado = null;
            this.redibujar();
            if (this.onSeleccionCambio) this.onSeleccionCambio();
        }
    }
    _esArcoSeleccionado(origen, destino) {
        return this.arcoSeleccionado &&
               this.arcoSeleccionado.origen === origen &&
               this.arcoSeleccionado.destino === destino;
    }


    /* ========== Animación en dos fases ========== */
    animarResultado(resultado, color) {
        this.limpiarCamino();
        if (!resultado) return;

        const orden  = resultado.ordenVisita || [];
        const arcosV = resultado.arcosVisita || [];
        const camino = resultado.camino || [];

        // FASE 1: exploración (amarillo, nodos y arcos)
        let i = 0;
        const t1 = setInterval(() => {
            if (i >= orden.length) {
                clearInterval(t1);
                // Pequeña pausa antes de la fase 2
                const pausa = Math.min(800, this.velocidadAnim * 1.5);
                const t2 = setTimeout(() => this._animarCaminoFinal(camino, color), pausa);
                this.timersAnim.push({ tipo: 'timeout', id: t2 });
                return;
            }
            this.nodosExploracion.push(orden[i]);
            if (arcosV[i]) {
                this.arcosExploracion.push({
                    origen:  arcosV[i].origen,
                    destino: arcosV[i].destino
                });
            }
            this.redibujar();
            i++;
        }, this.velocidadAnim);
        this.timersAnim.push({ tipo: 'interval', id: t1 });
    }

    _animarCaminoFinal(camino, color) {
        if (!camino || camino.length < 2) return;
        let i = 0;
        const total = camino.length - 1;
        const t = setInterval(() => {
            if (i >= total) {
                clearInterval(t);
                return;
            }
            this.arcosCamino.push({
                origen:  camino[i],
                destino: camino[i + 1],
                color
            });
            this.redibujar();
            i++;
        }, this.velocidadAnim);
        this.timersAnim.push({ tipo: 'interval', id: t });
    }

    limpiarCamino() {
        this.timersAnim.forEach(t => {
            if (t.tipo === 'interval') clearInterval(t.id);
            else clearTimeout(t.id);
        });
        this.timersAnim = [];
        this.nodosExploracion = [];
        this.arcosExploracion = [];
        this.arcosCamino = [];
        this.redibujar();
    }
}
