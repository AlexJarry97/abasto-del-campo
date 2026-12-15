window.Comparacion = {
  "escenarios": [
    {
      "id": "libre",
      "nombre": "Tendero libre",
      "previo_s": 0,
      "ayuda_pct": 15,
      "ayuda_media_s": 30,
      "fila_manual_s": 0,
      "fila_auto_s": 0.0,
      "total_manual_s": 49.0,
      "total_auto_s": 53.5,
      "activo_manual_s": 29.0,
      "activo_auto_s": 4.5,
      "ahorro_cliente_s": -4.5,
      "ahorro_tendero_s": 24.5,
      "p50_manual_s": 49,
      "p50_auto_s": 50,
      "p95_manual_s": 57,
      "p95_auto_s": 83,
      "equilibrio_cliente_pct": 0.0,
      "equilibrio_activo_pct": 96.67
    },
    {
      "id": "paralelo",
      "nombre": "Otra tarea en curso",
      "previo_s": 30,
      "ayuda_pct": 15,
      "ayuda_media_s": 30,
      "fila_manual_s": 30,
      "fila_auto_s": 4.5,
      "total_manual_s": 79.0,
      "total_auto_s": 58.0,
      "activo_manual_s": 29.0,
      "activo_auto_s": 4.5,
      "ahorro_cliente_s": 21.0,
      "ahorro_tendero_s": 24.5,
      "p50_manual_s": 79,
      "p50_auto_s": 50,
      "p95_manual_s": 87,
      "p95_auto_s": 113,
      "equilibrio_cliente_pct": 50.0,
      "equilibrio_activo_pct": 96.67
    },
    {
      "id": "frecuente",
      "nombre": "Ayuda frecuente",
      "previo_s": 30,
      "ayuda_pct": 45,
      "ayuda_media_s": 30,
      "fila_manual_s": 30,
      "fila_auto_s": 13.5,
      "total_manual_s": 79.0,
      "total_auto_s": 76.0,
      "activo_manual_s": 29.0,
      "activo_auto_s": 13.5,
      "ahorro_cliente_s": 3.0,
      "ahorro_tendero_s": 15.5,
      "p50_manual_s": 79,
      "p50_auto_s": 55,
      "p95_manual_s": 87,
      "p95_auto_s": 119,
      "equilibrio_cliente_pct": 50.0,
      "equilibrio_activo_pct": 96.67
    },
    {
      "id": "prolongada",
      "nombre": "Ayuda frecuente y larga",
      "previo_s": 30,
      "ayuda_pct": 45,
      "ayuda_media_s": 90,
      "fila_manual_s": 30,
      "fila_auto_s": 13.5,
      "total_manual_s": 79.0,
      "total_auto_s": 103.0,
      "activo_manual_s": 29.0,
      "activo_auto_s": 40.5,
      "ahorro_cliente_s": -24.0,
      "ahorro_tendero_s": -11.5,
      "p50_manual_s": 79,
      "p50_auto_s": 55,
      "p95_manual_s": 87,
      "p95_auto_s": 194,
      "equilibrio_cliente_pct": 25.0,
      "equilibrio_activo_pct": 32.22
    }
  ],
  "banco": {
    "0": {
      "n_pares": 4,
      "mediana_diferencia_ms": -2.5,
      "min_ms": -3,
      "max_ms": 4,
      "turno": 4617.5,
      "paralelo": 4619.0
    },
    "3000": {
      "n_pares": 4,
      "mediana_diferencia_ms": 2997.5,
      "min_ms": 2997,
      "max_ms": 3003,
      "turno": 7619.5,
      "paralelo": 4620.0
    }
  },
  "pares": [
    {
      "par": 1,
      "previo_ms": 3000,
      "modo": "turno",
      "inicio_ms": 3004,
      "jarra_ms": 5358,
      "entrega_ms": 7621,
      "otra_ms": 3004,
      "ambas_ms": 7621
    },
    {
      "par": 1,
      "previo_ms": 3000,
      "modo": "paralelo",
      "inicio_ms": 0,
      "jarra_ms": 2354,
      "entrega_ms": 4618,
      "otra_ms": 3000,
      "ambas_ms": 4618
    },
    {
      "par": 2,
      "previo_ms": 0,
      "modo": "paralelo",
      "inicio_ms": 0,
      "jarra_ms": 2355,
      "entrega_ms": 4619,
      "otra_ms": 3,
      "ambas_ms": 4619
    },
    {
      "par": 2,
      "previo_ms": 0,
      "modo": "turno",
      "inicio_ms": 0,
      "jarra_ms": 2352,
      "entrega_ms": 4616,
      "otra_ms": 0,
      "ambas_ms": 4616
    },
    {
      "par": 3,
      "previo_ms": 0,
      "modo": "turno",
      "inicio_ms": 0,
      "jarra_ms": 2351,
      "entrega_ms": 4614,
      "otra_ms": 0,
      "ambas_ms": 4614
    },
    {
      "par": 3,
      "previo_ms": 0,
      "modo": "paralelo",
      "inicio_ms": 0,
      "jarra_ms": 2354,
      "entrega_ms": 4617,
      "otra_ms": 0,
      "ambas_ms": 4617
    },
    {
      "par": 4,
      "previo_ms": 3000,
      "modo": "paralelo",
      "inicio_ms": 0,
      "jarra_ms": 2353,
      "entrega_ms": 4617,
      "otra_ms": 3000,
      "ambas_ms": 4617
    },
    {
      "par": 4,
      "previo_ms": 3000,
      "modo": "turno",
      "inicio_ms": 3001,
      "jarra_ms": 5351,
      "entrega_ms": 7614,
      "otra_ms": 3001,
      "ambas_ms": 7614
    },
    {
      "par": 5,
      "previo_ms": 3000,
      "modo": "turno",
      "inicio_ms": 3004,
      "jarra_ms": 5356,
      "entrega_ms": 7620,
      "otra_ms": 3004,
      "ambas_ms": 7620
    },
    {
      "par": 5,
      "previo_ms": 3000,
      "modo": "paralelo",
      "inicio_ms": 0,
      "jarra_ms": 2358,
      "entrega_ms": 4622,
      "otra_ms": 3003,
      "ambas_ms": 4622
    },
    {
      "par": 6,
      "previo_ms": 0,
      "modo": "paralelo",
      "inicio_ms": 0,
      "jarra_ms": 2358,
      "entrega_ms": 4621,
      "otra_ms": 0,
      "ambas_ms": 4621
    },
    {
      "par": 6,
      "previo_ms": 0,
      "modo": "turno",
      "inicio_ms": 0,
      "jarra_ms": 2356,
      "entrega_ms": 4619,
      "otra_ms": 0,
      "ambas_ms": 4619
    },
    {
      "par": 7,
      "previo_ms": 0,
      "modo": "turno",
      "inicio_ms": 0,
      "jarra_ms": 2360,
      "entrega_ms": 4623,
      "otra_ms": 0,
      "ambas_ms": 4623
    },
    {
      "par": 7,
      "previo_ms": 0,
      "modo": "paralelo",
      "inicio_ms": 0,
      "jarra_ms": 2356,
      "entrega_ms": 4619,
      "otra_ms": 0,
      "ambas_ms": 4619
    },
    {
      "par": 8,
      "previo_ms": 3000,
      "modo": "paralelo",
      "inicio_ms": 0,
      "jarra_ms": 2359,
      "entrega_ms": 4622,
      "otra_ms": 3005,
      "ambas_ms": 4622
    },
    {
      "par": 8,
      "previo_ms": 3000,
      "modo": "turno",
      "inicio_ms": 3002,
      "jarra_ms": 5355,
      "entrega_ms": 7619,
      "otra_ms": 3002,
      "ambas_ms": 7619
    }
  ]
};
