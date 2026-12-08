/* ==========================================================================
   NCBoutique - MODO DEMOSTRACION (solo frontend, sin backend).

   Intercepta todas las llamadas a /api/... que hace app.js y las responde
   aqui mismo, en el navegador. Los datos que se guardan (clientes, articulos,
   cajas, ventas...) quedan en el localStorage de este navegador.

   Acceso: usuario "admin", clave "123456".

   Para conectar un backend real en el futuro: quitar este archivo (y
   mock-data.js) de index.html; app.js no necesita cambios.
   ========================================================================== */
(function () {
  "use strict";

  const DB_KEY = "ncboutique.demo.db";
  const DEMO_TOKEN = "ncboutique-demo-token";
  const CREDENTIALS = { usuario: "admin", password: "123456" };
  const DEMO_USER = {
    codUsuario: "admin",
    nombreUsuario: "admin",
    status: 1,
    grupos: [{ codigo: "ADMI", nombre: "Administrador" }],
    permisos: [],
  };
  const FIXTURES = window.NCB_MOCK_FIXTURES || {};
  const realFetch = window.fetch.bind(window);

  // ---------------------------------------------------------------- utilidades
  function pad(n, size) {
    return String(n).padStart(size, "0");
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1, 2)}-${pad(d.getDate(), 2)}`;
  }

  function clone(value) {
    return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
  }

  // Copia un dato base reemplazando las marcas de fecha por la fecha actual.
  function materialize(value) {
    const todayIso = `${todayKey()}T04:00:00.000Z`;
    const nowIso = new Date().toISOString();
    return JSON.parse(
      JSON.stringify(value === undefined ? null : value)
        .replace(/"__TODAY__"/g, JSON.stringify(todayIso))
        .replace(/"__NOW__"/g, JSON.stringify(nowIso)),
    );
  }

  function fixture(path) {
    return Object.prototype.hasOwnProperty.call(FIXTURES, path) ? materialize(FIXTURES[path]) : undefined;
  }

  function norm(value) {
    return String(value ?? "").trim().toUpperCase();
  }

  function dateKey(value) {
    return String(value ?? "").slice(0, 10);
  }

  // ---------------------------------------------------------------- "base de datos"
  function seedDb() {
    return {
      version: 1,
      collections: {
        sucursales: (fixture("/sucursales") || {}).sucursales || [],
        impresoras: (fixture("/impresoras") || {}).impresoras || [],
        usuarios: [
          {
            codUsuario: "admin",
            nombreUsuario: "admin",
            status: 1,
            grupos: [{ codigo: "ADMI", nombre: "Administrador" }],
            permisos: [],
          },
        ],
      },
      catalogs: {},
      inventory: [],
      ventas: [],
      exchangeRate: (fixture("/exchange-rates/manual") || {}).item || { valorCambio: "0.00", valorMayor: "0.00", actualizadoEn: "" },
    };
  }

  let db = loadDb();

  function loadDb() {
    try {
      const raw = window.localStorage.getItem(DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 1) {
          return parsed;
        }
      }
    } catch (error) {
      console.warn("[demo] No se pudieron leer los datos guardados; se reinician.", error);
    }
    return seedDb();
  }

  function saveDb() {
    try {
      window.localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch (error) {
      console.warn("[demo] No se pudieron guardar los datos.", error);
    }
  }

  function collection(name) {
    if (!db.collections[name]) {
      db.collections[name] = [];
    }
    return db.collections[name];
  }

  // Borra todos los datos de la demostracion (desde la consola: ncbDemoReset()).
  window.ncbDemoReset = function () {
    window.localStorage.removeItem(DB_KEY);
    db = seedDb();
    saveDb();
    return "Datos de demostracion reiniciados.";
  };

  // ---------------------------------------------------------------- respuestas
  function json(body, status = 200) {
    return new Response(status === 204 ? null : JSON.stringify(body ?? {}), {
      status,
      headers: { "content-type": "application/json" },
    });
  }

  function fail(status, message) {
    return json({ statusCode: status, message }, status);
  }

  function notAvailable() {
    return fail(400, "Esta funcion necesita el servidor y no esta disponible en el modo demostracion.");
  }

  // Respuesta vacia "comodin" para consultas que no se simulan en detalle.
  function emptyList() {
    return { items: [], data: [], pagination: { page: 1, limit: 25, total: 0, totalPages: 0 } };
  }

  // ---------------------------------------------------------------- recursos CRUD
  // list/one: nombres de las claves que espera app.js. id: campos que forman la llave.
  const RESOURCES = {
    clientes: { list: "clientes", one: "cliente", id: ["codigo"], nextCode: { field: "codigo" } },
    proveedores: { list: "proveedores", one: "proveedor", id: ["codigo"], nextCode: { field: "codigo", pad: 3 } },
    trabajadores: { list: "trabajadores", one: "trabajador", id: ["cedula"], nextCode: { field: "codigo", numeric: true } },
    bancos: { list: "bancos", one: "banco", id: ["codigo"], nextCode: { field: "codigo", pad: 3 } },
    "tipos-pago": { list: "tiposPago", one: "tipoPago", id: ["codigo"], nextCode: { field: "codigo", numeric: true } },
    impresoras: { list: "impresoras", one: "impresora", id: ["id"], auto: "id", nextCode: { field: "id", numeric: true } },
    sucursales: { list: "sucursales", one: "sucursal", id: ["codigo"] },
    cajas: { list: "cajas", one: "caja", id: ["serie", "fecha"] },
    compras: { list: "compras", one: "compra", id: ["documento", "proveedor"], nextCode: { field: "documento" } },
    gastos: { list: "gastos", one: "gasto", id: ["id"], auto: "id" },
    users: { list: "usuarios", one: "usuario", id: ["codUsuario"], store: "usuarios" },
    adjustments: { list: "items", one: "ajuste", id: ["numero"], auto: "numero", nextCode: { field: "numero", numeric: true } },
    transfers: { list: "items", one: "transferencia", id: ["numero"], auto: "numero", nextCode: { field: "numero", numeric: true } },
    "devoluciones-rapidas": { list: "items", one: "devolucion", id: ["numero"], auto: "numero" },
    "dev-returns/drafts": { list: "items", one: "draft", id: ["numero"], auto: "numero", nextCode: { field: "numero", numeric: true } },
    "dev-returns/returns": { list: "items", one: "devolucion", id: ["numero"], auto: "numero" },
    "price-changes": { list: "items", one: "lote", id: ["id"], auto: "id" },
    "toma-fisica": { list: "data", one: "toma", id: ["numero"], auto: "numero" },
  };

  function recordKey(config, record) {
    return config.id
      .map((field) => (field === "fecha" ? dateKey(record[field]) : norm(record[field])))
      .join("|");
  }

  function idFromSegments(config, segments) {
    return config.id
      .map((field, index) => (field === "fecha" ? dateKey(segments[index]) : norm(decodeURIComponent(segments[index] || ""))))
      .join("|");
  }

  function nextNumber(items, field) {
    return items.reduce((max, item) => Math.max(max, Number.parseInt(item[field], 10) || 0), 0) + 1;
  }

  function nextCode(config, items) {
    const spec = config.nextCode;
    if (!spec) return undefined;
    const n = nextNumber(items, spec.field);
    if (spec.numeric) return n;
    return spec.pad ? pad(n, spec.pad) : String(n);
  }

  // Ajustes propios de algunos recursos al guardar.
  function decorate(name, record, isNew) {
    const now = new Date();
    if (name === "cajas") {
      record.fecha = dateKey(record.fecha) || todayKey();
      if (isNew) {
        record.status = 0;
        record.horaApertura = record.horaApertura || `${pad(now.getHours(), 2)}:${pad(now.getMinutes(), 2)}`;
        record.ultimaFactura = record.ultimaFactura ?? "0";
        record.facturaInicial = record.facturaInicial ?? "1";
      }
      record.statusNombre = record.status === 2 ? "Caja cerrada" : record.status === 1 ? "Apertura con ventas" : "Apertura hecha";
      record.puedeEliminar = record.status === 0;
    }
    if (record.status !== undefined && record.statusNombre === undefined && name !== "cajas") {
      record.statusNombre = Number(record.status) === 1 ? "Activo" : "Inactivo";
    }
    if (isNew && record.fecha === undefined && ["adjustments", "transfers", "gastos", "compras"].includes(name)) {
      record.fecha = now.toISOString();
    }
    return record;
  }

  function handleResource(name, config, method, rest, body, query) {
    const items = collection(config.store || name.replace(/\//g, "_"));

    // Metadatos: dato base + el siguiente codigo libre.
    if (method === "GET" && rest[0] === "metadata") {
      const meta = fixture(`/${name}/metadata`) || { defaults: {} };
      const code = nextCode(config, items);
      if (code !== undefined && meta.defaults) {
        meta.defaults[config.nextCode.field] = code;
      }
      return json(meta);
    }

    // Lista
    if (method === "GET" && rest.length === 0) {
      let list = clone(items);
      const search = norm(query.get("buscar") || query.get("search") || "");
      if (search) {
        list = list.filter((item) => norm(JSON.stringify(item)).includes(search));
      }
      const extra = name === "gastos" ? { totales: gastosTotales(list) } : {};
      return json({ [config.list]: list, ...(config.list !== "items" ? { items: list } : {}), ...extra });
    }

    // Crear
    if (method === "POST" && rest.length === 0) {
      const record = clone(body) || {};
      if (config.auto && (record[config.auto] === undefined || record[config.auto] === "" || record[config.auto] === null)) {
        record[config.auto] = nextNumber(items, config.auto);
      }
      const key = recordKey(config, record);
      if (items.some((item) => recordKey(config, item) === key)) {
        return fail(409, "Ya existe un registro con ese codigo.");
      }
      decorate(name, record, true);
      items.push(record);
      saveDb();
      return json({ [config.one]: record }, 201);
    }

    const idLength = config.id.length;
    const key = idFromSegments(config, rest.slice(0, idLength));
    const action = rest[idLength];
    const index = items.findIndex((item) => recordKey(config, item) === key);

    if (index < 0) {
      if (method === "GET" && !action) {
        return fail(404, "No se encontro el registro.");
      }
      if (method === "DELETE") {
        return json({ ok: true });
      }
      return fail(404, "No se encontro el registro.");
    }

    if (method === "GET" && !action) {
      return json({ [config.one]: clone(items[index]) });
    }

    if (method === "DELETE" && !action) {
      items.splice(index, 1);
      saveDb();
      return json({ ok: true });
    }

    if ((method === "PATCH" || method === "PUT") && !action) {
      const updated = { ...items[index], ...(clone(body) || {}) };
      decorate(name, updated, false);
      items[index] = updated;
      saveDb();
      return json({ [config.one]: updated });
    }

    // Acciones: aprobar, cerrar, anular, exportar...
    if (action) {
      const record = items[index];
      if (action === "close") {
        record.status = 2;
        const now = new Date();
        record.horaCierre = `${pad(now.getHours(), 2)}:${pad(now.getMinutes(), 2)}`;
      } else if (action === "approve") {
        record.status = 1;
        record.statusNombre = "Aprobado";
      } else if (action === "anular") {
        record.status = 2;
        record.anulado = true;
        record.statusNombre = "Anulado";
      } else if (action === "reject") {
        record.status = 3;
        record.statusNombre = "Rechazado";
      }
      decorate(name, record, false);
      saveDb();
      return json({ [config.one]: clone(record), ok: true });
    }

    return notAvailable();
  }

  function gastosTotales(list) {
    return ["BS", "USD"].map((moneda) => {
      const delMoneda = list.filter((g) => norm(g.moneda) === moneda && !g.anulado);
      const monto = delMoneda.reduce((sum, g) => sum + (Number.parseFloat(g.monto) || 0), 0);
      return { moneda, monto: monto.toFixed(2), cantidad: delMoneda.length };
    });
  }

  // ---------------------------------------------------------------- catalogos
  const CATALOGS = ["tallas", "colores", "fabricantes", "marcas", "categorias", "impuestos"];

  function catalog(name) {
    if (!db.catalogs[name]) {
      db.catalogs[name] = [];
    }
    return db.catalogs[name];
  }

  function findCatalogEntry(name, value) {
    const wanted = norm(value);
    if (!wanted) return null;
    return catalog(name).find((item) => norm(item.codigo) === wanted || norm(item.nombre) === wanted) || null;
  }

  function handleCatalogs(method, rest, body) {
    const name = rest[0];
    if (name === "import") {
      return notAvailable();
    }
    if (!CATALOGS.includes(name)) {
      return json({ items: [] });
    }
    const items = catalog(name);

    if (method === "GET" && rest.length === 1) {
      return json({ items: clone(items) });
    }

    if (method === "POST" && rest.length === 1) {
      const record = clone(body) || {};
      if (record.codigo === undefined || record.codigo === "") {
        record.codigo = name === "impuestos" ? nextNumber(items, "codigo") : norm(record.nombre).slice(0, 6);
      }
      if (record.nombre === undefined) {
        record.nombre = String(record.codigo);
      }
      const existing = items.findIndex((item) => norm(item.codigo) === norm(record.codigo));
      if (existing >= 0) {
        items[existing] = { ...items[existing], ...record };
      } else {
        items.push(record);
      }
      saveDb();
      return json({ item: record }, 201);
    }

    const code = norm(decodeURIComponent(rest[1] || ""));
    const index = items.findIndex((item) => norm(item.codigo) === code);
    if (index < 0) {
      return fail(404, "No se encontro el registro.");
    }
    if (method === "DELETE") {
      items.splice(index, 1);
      saveDb();
      return json({ ok: true });
    }
    if (method === "PATCH" || method === "PUT") {
      items[index] = { ...items[index], ...(clone(body) || {}) };
      saveDb();
      return json({ item: items[index] });
    }
    return json({ item: clone(items[index]) });
  }

  // ---------------------------------------------------------------- inventario (articulos)
  function catalogRef(name, value) {
    const entry = findCatalogEntry(name, value);
    if (entry) {
      return { codigo: entry.codigo, nombre: entry.nombre };
    }
    return { codigo: value || "", nombre: value || "" };
  }

  // Convierte lo que envia el formulario de articulos al formato que devuelve el API.
  function articleFromPayload(payload, previous) {
    const g = payload.general || {};
    const tc = payload.tallasColores || {};
    const p = payload.precios || {};
    const promo = p.promocion || { activa: false };
    const impuesto = p.impuesto ? findCatalogEntry("impuestos", p.impuesto.codigo) : null;
    const prevInv = (previous && previous.inventario) || {};
    const tipoNombre = typeof g.tipo === "string" ? g.tipo : g.tipo?.nombre || "articulo";
    const statusNombre = typeof g.status === "string" ? g.status : g.status?.nombre || "activo";
    const detal = p.detal || "0";
    let porcentaje = promo.porcentajeDescuento;
    if (promo.activa && !porcentaje && promo.precio && Number.parseFloat(detal) > 0) {
      porcentaje = (100 - (Number.parseFloat(promo.precio) / Number.parseFloat(detal)) * 100).toFixed(2);
    }
    let precioPromo = promo.precio;
    if (promo.activa && !precioPromo && porcentaje) {
      precioPromo = (Number.parseFloat(detal) * (1 - Number.parseFloat(porcentaje) / 100)).toFixed(2);
    }

    return {
      codigoBarra: norm(payload.codigoBarra),
      referencia: payload.referencia || "",
      codigoBarraAnt: g.familia || "",
      general: {
        familia: g.familia || "",
        nombre: g.nombre || "",
        categoria: catalogRef("categorias", g.categoria),
        fabricante: catalogRef("fabricantes", g.fabricante),
        marca: catalogRef("marcas", g.marca),
        puntoRecorte: g.puntoRecorte || "0",
        nota: g.nota || "",
        tipo: { codigo: tipoNombre === "servicio" ? 1 : 0, nombre: tipoNombre },
        status: { codigo: statusNombre === "activo" ? 1 : 0, nombre: statusNombre },
      },
      tallasColores: {
        talla: { codigo: tc.talla || "" },
        colores: catalogRef("colores", tc.colores),
      },
      precios: {
        impuesto: impuesto
          ? { codigo: impuesto.codigo, nombre: impuesto.nombre, porcentaje: impuesto.porcentaje ?? impuesto.porcentajeImpuesto ?? "0" }
          : { codigo: p.impuesto?.codigo ?? 0, nombre: "", porcentaje: "0" },
        detal,
        mayor: p.mayor || "0",
        afiliado: p.afiliado || "0",
        promocion: {
          activa: Boolean(promo.activa),
          porcentajeDescuento: promo.activa ? porcentaje || "0" : null,
          precio: promo.activa ? precioPromo || "0" : "0",
          desde: promo.activa ? promo.desde || null : null,
          hasta: promo.activa ? promo.hasta || null : null,
        },
      },
      inventario: {
        existenciaInicial: prevInv.existenciaInicial ?? "0",
        existenciaActual: prevInv.existenciaActual ?? "0",
        costos: {
          inicial: payload.costoInicial || "0",
          promedio: payload.costoPromedio || "0",
          ultimo: payload.ultimoCosto || "0",
          dolar: payload.costoDolar || "0",
        },
        fechas: {
          fechaInicial: prevInv.fechas?.fechaInicial || new Date().toISOString(),
          fechaFinal: null,
          fechaPrimerMovimiento: prevInv.fechas?.fechaPrimerMovimiento || null,
          ultimaActualizacion: new Date().toISOString(),
        },
        serializado: payload.serializado ? 1 : 0,
      },
    };
  }

  function handleInventory(method, rest, body, query) {
    if (rest[0] === "catalogs") {
      return handleCatalogs(method, rest.slice(1), body);
    }

    if (rest[0] === "creation-metadata") {
      const meta = fixture("/inventory/creation-metadata") || {};
      meta.catalogos = {};
      CATALOGS.forEach((name) => {
        meta.catalogos[name] = clone(catalog(name));
      });
      if (meta.contexto) meta.contexto.baseDatos = "demo";
      return json(meta);
    }

    if (rest[0] === "resolve-creation-autofill" || rest[0] === "creation-autofill") {
      return json({});
    }

    const items = db.inventory;

    if (method === "GET" && rest.length === 0) {
      const search = norm(query.get("buscar") || query.get("search") || "");
      const status = String(query.get("status") || "").toLowerCase();
      const limit = Math.max(1, Number.parseInt(query.get("limit") || "10", 10) || 10);
      const page = Math.max(1, Number.parseInt(query.get("page") || "1", 10) || 1);
      let list = items.filter((item) => {
        if (status && status !== "todos" && item.general?.status?.nombre !== status) return false;
        if (!search) return true;
        return [item.codigoBarra, item.referencia, item.general?.nombre, item.general?.familia, item.general?.marca?.nombre]
          .some((value) => norm(value).includes(search));
      });
      const total = list.length;
      list = list.slice((page - 1) * limit, page * limit);
      return json({ data: clone(list), pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
    }

    if (method === "POST" && rest.length === 0) {
      const article = articleFromPayload(body || {}, null);
      if (!article.codigoBarra) {
        return fail(400, "El codigo de barra es obligatorio.");
      }
      if (items.some((item) => item.codigoBarra === article.codigoBarra)) {
        return fail(409, "Ya existe un articulo con ese codigo de barra.");
      }
      items.push(article);
      saveDb();
      return json({ mercancia: article }, 201);
    }

    const code = norm(decodeURIComponent(rest[0] || ""));
    const index = items.findIndex((item) => item.codigoBarra === code);
    if (index < 0) {
      return fail(404, "No se encontro el articulo.");
    }
    if (method === "GET") {
      return json({ mercancia: clone(items[index]) });
    }
    if (method === "DELETE") {
      items.splice(index, 1);
      saveDb();
      return json({ ok: true });
    }
    if (method === "PATCH" || method === "PUT") {
      const updated = articleFromPayload({ ...(body || {}), codigoBarra: body?.codigoBarra || code }, items[index]);
      items[index] = updated;
      saveDb();
      return json({ mercancia: updated });
    }
    return notAvailable();
  }

  // ---------------------------------------------------------------- facturacion
  function handleFacturacion(method, rest, body) {
    if (method === "POST" && rest[0] === "sales") {
      const payload = clone(body) || {};
      const cajas = collection("cajas");
      const serie = payload.serie || payload.cajaSerie || "";
      const caja = cajas.find((c) => norm(c.serie) === norm(serie) && c.status !== 2) || cajas.find((c) => c.status !== 2);
      let numeroFactura = db.ventas.length + 1;
      if (caja) {
        numeroFactura = (Number.parseInt(caja.ultimaFactura, 10) || 0) + 1;
        caja.ultimaFactura = String(numeroFactura);
        caja.status = 1;
        decorate("cajas", caja, false);
      }
      const lineas = payload.lineas || payload.items || payload.detalle || [];
      if (Array.isArray(lineas)) {
        lineas.forEach((linea) => {
          const article = db.inventory.find((item) => item.codigoBarra === norm(linea.codigoBarra));
          if (article) {
            const actual = Number.parseFloat(article.inventario.existenciaActual) || 0;
            article.inventario.existenciaActual = String(actual - (Number.parseFloat(linea.cantidad) || 0));
          }
        });
      }
      const venta = {
        ...payload,
        numeroFactura: String(numeroFactura),
        serie: caja?.serie || serie,
        fecha: new Date().toISOString(),
        emisionContingencia: Boolean(payload.emisionContingencia),
      };
      db.ventas.push(venta);
      saveDb();
      return json({ venta }, 201);
    }
    return json(emptyList());
  }

  // ---------------------------------------------------------------- enrutador
  async function handle(url, init, apiPath) {
    const method = String(init?.method || "GET").toUpperCase();
    const path = apiPath.replace(/^\/api/, "") || "/";
    const segments = path.split("/").filter(Boolean);
    const query = url.searchParams;
    let body = null;
    if (init?.body && typeof init.body === "string") {
      try {
        body = JSON.parse(init.body);
      } catch {
        body = null;
      }
    }

    // --- Autenticacion
    if (path === "/auth/login" && method === "POST") {
      const usuario = String(body?.usuario || "").trim().toLowerCase();
      const password = String(body?.password || "");
      if (usuario !== CREDENTIALS.usuario || password !== CREDENTIALS.password) {
        return fail(401, "Usuario o clave incorrectos.");
      }
      return json({ accessToken: DEMO_TOKEN, tokenType: "Bearer", usuario: clone(DEMO_USER), edicion: "completa" }, 201);
    }

    const headers = new Headers(init?.headers || {});
    const authorized = headers.get("Authorization") === `Bearer ${DEMO_TOKEN}`;
    if (!authorized && path !== "/health") {
      return fail(401, "Sesion no valida.");
    }

    if (path === "/auth/me") {
      return json({ usuario: clone(DEMO_USER), edicion: "completa" });
    }
    if (path === "/health") {
      return json({ status: "ok", app: "ncboutique-demo" });
    }

    // --- Modulos con logica propia
    if (segments[0] === "inventory") {
      return handleInventory(method, segments.slice(1), body, query);
    }
    if (segments[0] === "facturacion") {
      return handleFacturacion(method, segments.slice(1), body);
    }
    if (path === "/exchange-rates/manual") {
      if (method === "GET") {
        return json({ item: clone(db.exchangeRate) });
      }
      db.exchangeRate = { ...db.exchangeRate, ...(body || {}), actualizadoEn: new Date().toISOString() };
      saveDb();
      return json({ item: clone(db.exchangeRate) });
    }
    if (path === "/users/groups") {
      const usuarios = collection("usuarios");
      const grupos = [
        { codigo: "ADMI", nombre: "Administrador", protegidoAdmin: true },
        { codigo: "CAJA", nombre: "Cajero" },
        { codigo: "INVE", nombre: "Inventario" },
      ].map((grupo) => ({
        ...grupo,
        permisos: [],
        totalUsuarios: usuarios.filter((u) => (u.grupos || []).some((g) => norm(g.codigo || g) === grupo.codigo)).length,
      }));
      return json({ grupos });
    }
    if (segments[0] === "cajas" && segments[1] === "reports") {
      return notAvailable();
    }
    if (path === "/invoice-returns/open-sales") {
      return json({ items: clone(db.ventas.slice(-50).reverse()) });
    }

    // --- Recursos CRUD (se busca el prefijo mas largo)
    const resourceName = Object.keys(RESOURCES)
      .filter((name) => path === `/${name}` || path.startsWith(`/${name}/`))
      .sort((a, b) => b.length - a.length)[0];
    if (resourceName) {
      const rest = path.slice(resourceName.length + 1).split("/").filter(Boolean);
      // Sub-rutas de solo consulta con datos base (ej. /transfers/metadata, /transfers/inbound).
      const fixed = rest.length > 0 && rest[0] !== "metadata" ? fixture(path) : undefined;
      if (method === "GET" && fixed !== undefined) {
        return json(fixed);
      }
      const reserved = ["inbound", "sync", "inventory-bulk", "context", "preview", "comparacion", "lotes", "reporte", "open-sales"];
      if (!reserved.includes(rest[0])) {
        return handleResource(resourceName, RESOURCES[resourceName], method, rest, body, query);
      }
    }

    // --- Consultas con datos base grabados
    const fixedGet = method === "GET" ? fixture(path) : fixture(`${method} ${path}`);
    if (fixedGet !== undefined) {
      return json(fixedGet);
    }

    // --- Comodines
    if (method === "GET") {
      return json(emptyList());
    }
    return json({ ok: true, items: [], message: "Operacion registrada (modo demostracion)." });
  }

  window.fetch = function (input, init) {
    let url;
    try {
      url = new URL(typeof input === "string" ? input : input.url, window.location.href);
    } catch {
      return realFetch(input, init);
    }
    // Abierto con doble clic (file://) el navegador no da un "origin" comparable.
    const sameSite =
      url.protocol === "file:"
        ? window.location.protocol === "file:"
        : url.origin === window.location.origin;
    // En Windows con file:// la ruta trae la unidad: /H:/api/... -> /api/...
    const apiPath = url.pathname.replace(/^\/[A-Za-z]:(?=\/)/, "");
    if (!sameSite || !apiPath.startsWith("/api/")) {
      return realFetch(input, init);
    }
    return handle(url, init, apiPath).catch((error) => {
      console.error("[demo] Error simulando", url.pathname, error);
      return fail(500, "Error interno del modo demostracion.");
    });
  };

  saveDb();
  console.info("[NCBoutique] Modo demostracion activo: sin backend. Usuario admin / clave 123456.");
})();
