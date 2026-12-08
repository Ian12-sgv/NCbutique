// Datos base del modo demostracion (sin backend). Generado a partir de las
// respuestas del API original con la base vacia. __TODAY__/__NOW__ se
// reemplazan por la fecha actual al usarse.
window.NCB_MOCK_FIXTURES = {
  "/inventory/creation-metadata": {
    "defaults": {
      "general": {
        "categoria": "00",
        "puntoRecorte": "0",
        "tipo": {
          "codigo": 0,
          "nombre": "articulo"
        },
        "status": {
          "codigo": 1,
          "nombre": "activo"
        }
      },
      "precios": {
        "impuesto": 1,
        "promocion": {
          "activa": false
        }
      }
    },
    "opciones": {
      "tipos": [
        {
          "codigo": 0,
          "nombre": "articulo"
        },
        {
          "codigo": 1,
          "nombre": "servicio"
        }
      ],
      "status": [
        {
          "codigo": 1,
          "nombre": "activo"
        },
        {
          "codigo": 0,
          "nombre": "inactivo"
        }
      ]
    },
    "contexto": {
      "puedeCrearArticulos": true,
      "esBodegaPrincipal": true,
      "baseDatos": "ncboutique"
    },
    "catalogos": {
      "marcas": [],
      "tallas": [],
      "colores": [],
      "fabricantes": [],
      "categorias": [],
      "impuestos": []
    }
  },
  "/inventory": {
    "data": [],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 0,
      "totalPages": 0
    }
  },
  "/exchange-rates/manual": {
    "item": {
      "valorCambio": "0.00",
      "valorMayor": "0.00",
      "actualizadoEn": ""
    }
  },
  "/cajas": {
    "cajas": []
  },
  "/cajas/metadata": {
    "defaults": {
      "fecha": "__TODAY__",
      "numeroCaja": 1,
      "facturaInicial": "1",
      "ultimaFactura": "0",
      "horaApertura": "09:53",
      "horaCierre": "",
      "status": 0
    },
    "series": []
  },
  "/tipos-pago/metadata": {
    "defaults": {
      "codigo": 1,
      "status": 1
    }
  },
  "/tipos-pago": {
    "tiposPago": []
  },
  "/clientes/metadata": {
    "defaults": {
      "codigo": "1",
      "fechaIngreso": "__TODAY__",
      "status": 1,
      "tipo": 1,
      "tipoContribuyente": 1
    },
    "tiposCliente": [],
    "tiposContribuyente": []
  },
  "/clientes": {
    "clientes": []
  },
  "/proveedores/metadata": {
    "defaults": {
      "codigo": "001",
      "tipo": 1,
      "fechaIngreso": "__TODAY__",
      "status": 1,
      "pais": "VENEZUELA"
    },
    "tiposProveedor": []
  },
  "/proveedores": {
    "proveedores": []
  },
  "/sucursales": {
    "sucursales": [
      {
        "codigo": "001",
        "nombre": "Tienda 001 - NCBoutique",
        "direccion": "",
        "telefono": "",
        "status": 1,
        "statusNombre": "Abierta",
        "porcentajeDeRedondeo": "0"
      },
      {
        "codigo": "B002",
        "nombre": "Bodega 002 - NCBoutique",
        "direccion": "",
        "telefono": "",
        "status": 1,
        "statusNombre": "Abierta",
        "porcentajeDeRedondeo": "0"
      }
    ]
  },
  "/trabajadores/metadata": {
    "defaults": {
      "codigo": 1,
      "fechaIngreso": "__TODAY__",
      "fechaNacimiento": "__TODAY__",
      "status": 1
    },
    "cargos": []
  },
  "/trabajadores": {
    "trabajadores": []
  },
  "/inventory/catalogs/impuestos": {
    "items": []
  },
  "/inventory/catalogs/tallas": {
    "items": []
  },
  "/inventory/catalogs/colores": {
    "items": []
  },
  "/inventory/catalogs/fabricantes": {
    "items": []
  },
  "/inventory/catalogs/marcas": {
    "items": []
  },
  "/inventory/catalogs/categorias": {
    "items": []
  },
  "/adjustments/metadata": {
    "defaults": {
      "fecha": "__NOW__",
      "status": 0,
      "idLote": 1,
      "tipo": "positivo",
      "tipoAjuste": 1
    },
    "tiposAjuste": [
      {
        "tipo": "positivo",
        "tipoAjuste": 1,
        "signo": 1,
        "descripcion": "POSITIVO - SUMA"
      },
      {
        "tipo": "negativo",
        "tipoAjuste": 2,
        "signo": -1,
        "descripcion": "NEGATIVO - RESTA"
      }
    ],
    "lotes": [
      {
        "id": 1,
        "lote": "S/DEFINIR",
        "descripcion": "Sin definir",
        "estado": 1
      }
    ]
  },
  "/price-changes/context": {
    "nodeId": "ORIGEN",
    "tipo": "BODEGA"
  },
  "/transfers/sync/nodes": {
    "nodes": [
      {
        "nodeId": "TIENDA001",
        "sucursalCodigo": "001",
        "nombre": "Tienda 001 - NCBoutique",
        "tipo": "TIENDA",
        "creado": "__NOW__",
        "actualizado": "__NOW__",
        "ultimaConexion": "__NOW__"
      },
      {
        "nodeId": "BODEGA002",
        "sucursalCodigo": "B002",
        "nombre": "Bodega 002 - NCBoutique",
        "tipo": "BODEGA",
        "creado": "__NOW__",
        "actualizado": "__NOW__",
        "ultimaConexion": "__NOW__"
      }
    ]
  },
  "/compras": {
    "compras": []
  },
  "/compras/metadata": {
    "defaults": {
      "documento": "1",
      "proveedor": "",
      "fecha": "__TODAY__",
      "fechaFactura": "",
      "tipoPago": 1,
      "observacion": "",
      "totalMercancia": "0.00",
      "tasaCambio": "0.00",
      "usuario": "admin",
      "status": 0,
      "destino": "B002",
      "destinoNombre": "Bodega 002 - galpon barquisimeto",
      "idLote": 2,
      "porcImpuestoGeneral": "0.00"
    },
    "proveedores": [],
    "tiposPago": [],
    "destinos": [
      {
        "codigo": "B002",
        "nombre": "Bodega 002 - NCBoutique",
        "status": 1
      },
      {
        "codigo": "001",
        "nombre": "Tienda 001 - NCBoutique",
        "status": 1
      }
    ],
    "contexto": {
      "baseDatos": "ncboutique",
      "destinoActual": "B002"
    }
  },
  "/bancos/metadata": {
    "defaults": {
      "codigo": "001",
      "status": 1
    }
  },
  "/bancos": {
    "bancos": []
  },
  "/impresoras/metadata": {
    "defaults": {
      "id": 1,
      "status": 0,
      "idProcesoImpresion": 1
    },
    "reportFormats": [
      {
        "id": 1,
        "fileName": "crpFacturaGRD.rpt",
        "label": "crpFacturaGRD.rpt"
      },
      {
        "id": 2,
        "fileName": "crpFacturaPEQ.rpt",
        "label": "crpFacturaPEQ.rpt"
      },
      {
        "id": 3,
        "fileName": "crpFacturaPEQ (1).rpt",
        "label": "crpFacturaPEQ (1).rpt"
      },
      {
        "id": 4,
        "fileName": "crpFacturaPEQ (2).rpt",
        "label": "crpFacturaPEQ (2).rpt"
      }
    ]
  },
  "/impresoras": {
    "impresoras": [
      {
        "id": 0,
        "nombreImpresora": "NO APLICA",
        "status": 1,
        "idProcesoImpresion": 0,
        "montoMaximoDiario": "99000000",
        "incluyeIGTF": false
      }
    ]
  },
  "/transfers/metadata": {
    "defaults": {
      "fecha": "__NOW__",
      "idDespacho": null,
      "status": 0
    },
    "sucursales": [
      {
        "codigo": "001",
        "nombre": "Tienda 001 - NCBoutique",
        "status": 1
      },
      {
        "codigo": "B002",
        "nombre": "Bodega 002 - NCBoutique",
        "status": 1
      }
    ],
    "tiposDespacho": []
  },
  "/transfers/inbound": {
    "items": []
  },
  "/dev-returns/returns": {
    "items": []
  },
  "/dev-returns/inbound": {
    "items": []
  },
  "/dev-returns/drafts": {
    "items": []
  },
  "/dev-returns/drafts/inbound": {
    "items": []
  },
  "/dev-returns/metadata": {
    "defaults": {
      "fecha": "__NOW__",
      "status": 0,
      "codigoOrigen": "ORIGEN",
      "codigoDestino": "B002"
    },
    "contexto": {
      "sucursalCodigo": "ORIGEN",
      "nodeId": "ORIGEN",
      "nombre": "ORIGEN",
      "tipo": "BODEGA"
    },
    "bandejas": {
      "enviados": 0,
      "recibidos": 0
    },
    "origenes": [
      {
        "codigo": "ORIGEN",
        "nombre": "ORIGEN",
        "status": 1
      },
      {
        "codigo": "B002",
        "nombre": "Bodega 002 - NCBoutique",
        "status": 1
      }
    ],
    "destinos": [
      {
        "codigo": "B002",
        "nombre": "Bodega 002 - NCBoutique",
        "status": 1
      }
    ]
  },
  "/devoluciones-rapidas/metadata": {
    "nodo": {
      "nodeId": "ORIGEN",
      "sucursalCodigo": "ORIGEN",
      "role": "central",
      "esVps": false,
      "conflicto": null
    },
    "puedeRegistrar": true,
    "tiendas": [
      {
        "codigo": "001",
        "nombre": "Tienda 001 - NCBoutique",
        "status": 1
      }
    ]
  },
  "/devoluciones-rapidas": {
    "items": []
  },
  "/devoluciones-rapidas/inbound": {
    "items": []
  },
  "/invoice-returns/open-sales": {
    "items": []
  },
  "/gastos/metadata": {
    "categorias": [
      "ALQUILER",
      "SERVICIOS",
      "NOMINA",
      "MANTENIMIENTO",
      "LIMPIEZA",
      "TRANSPORTE",
      "PAPELERIA",
      "IMPUESTOS",
      "OTROS"
    ],
    "monedas": [
      "BS",
      "USD"
    ],
    "defaults": {
      "categoria": "SERVICIOS",
      "moneda": "BS"
    }
  },
  "/gastos": {
    "gastos": [],
    "totales": [
      {
        "moneda": "BS",
        "monto": "0.00",
        "cantidad": 0
      },
      {
        "moneda": "USD",
        "monto": "0.00",
        "cantidad": 0
      }
    ]
  },
  "POST /dev-returns/sync/pull": {
    "enabled": false,
    "processed": 0,
    "imported": 0,
    "results": [],
    "message": "Esta sede local no tiene una ruta remota de devoluciones configurada para descarga automatica."
  }
};
