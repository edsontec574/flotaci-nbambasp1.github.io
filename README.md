# Simulador de Flotación Colectiva - Las Bambas

## 📋 Descripción

Aplicación web interactiva que simula el circuito de flotación colectiva (Rougher y Rougher-Scavenger) de la planta concentradora Las Bambas. El simulador replica el comportamiento de una sala de control real con lógica operacional completa.

## 🎯 Características Principales

### 🏭 Circuito de Flotación
- **28 celdas de flotación** organizadas en 4 líneas paralelas
- **Etapa Rougher**: 8 celdas (2 por línea) - Recuperación primaria
- **Etapa Rougher-Scavenger**: 20 celdas (5 por línea) - Recuperación secundaria
- Celdas autoaspiradas de 257 m³ y 250 kW cada una

### ⚙️ Variables Operativas
- **pH del circuito**: Rango operacional 8.0 - 10.0
- **Dosificación de reactivos**:
  - Colector: 0-100 g/t (óptimo: 20-40 g/t)
  - Espumante: 0-50 g/t (óptimo: 10-20 g/t)
  - Diésel: 0-30 g/t (óptimo: 3-8 g/t)
- **Ley de Cu en alimentación**: 1.07% - 3.80%

### 🎛️ Control de Planta
- **Secuencia de arranque automática** (contra-corriente)
- **Secuencia de parada controlada** (flujo directo)
- **Parada de emergencia** inmediata
- **Interlocks de seguridad** automáticos

### 📊 Monitoreo en Tiempo Real
- Balance de masa y metalúrgico
- Recuperación de cobre y molibdeno
- Gráficos de tendencias
- Sistema de alarmas con prioridades (Crítica, Alta, Media, Baja)
- Estado individual de cada celda

## 🚀 Cómo Usar

### Instalación
No requiere instalación. Simplemente abra el archivo `index.html` en un navegador web moderno.

### Operación Básica

1. **Configurar Variables Operativas**
   - Ajuste el pH, dosificación de reactivos y ley de alimentación usando los controles del panel izquierdo
   - Los valores se actualizan en tiempo real

2. **Iniciar la Planta**
   - Haga clic en el botón "▶ ARRANQUE"
   - El sistema ejecutará automáticamente la secuencia de arranque
   - Observe el progreso en el indicador de estado

3. **Monitorear Operación**
   - Visualice el estado de las 28 celdas en el diagrama central
   - Revise las alarmas activas en el panel derecho
   - Analice las tendencias de variables clave

4. **Interactuar con Celdas**
   - Haga clic en cualquier celda para ver detalles
   - Cambie el modo de control (AUTO/MANUAL)
   - Ajuste setpoints de nivel

5. **Detener la Planta**
   - Haga clic en "⏹ PARADA" para una parada controlada
   - Use "⚠ EMERGENCIA" solo en situaciones críticas

## 📐 Balance de Masa de Referencia

| Corriente | Flujo Sólidos (ts/h) | % Sólidos | Ley Cu (%) |
|-----------|---------------------|-----------|------------|
| **Alimentación** | 6,340 | 38.0 | 1.5 |
| **Conc. Rougher** | 352 | 27.0 | 12.5 |
| **Conc. Scavenger** | 404 | 15.9 | 6.8 |
| **Relave Final** | 5,584 | 43.4 | 0.39 |

**Recuperación Global de Cu**: ~85.5%

## 🔬 Modelo de Simulación

### Cinética de Flotación
El simulador utiliza un modelo cinético de dos componentes (rápido y lento):

```
R = Rmax_fast × (1 - e^(-k_fast × t)) + Rmax_slow × (1 - e^(-k_slow × t))
```

### Factores de Eficiencia
- **pH**: Óptimo en 9.0, penalización por desviación
- **Reactivos**: Eficiencia basada en dosificación óptima
- **Eficiencia global**: Producto de factores individuales

## ⚠️ Sistema de Alarmas

### Prioridades
- **🔴 CRÍTICA**: Activa interlocks, detiene equipos
- **🟠 ALTA**: Requiere acción inmediata
- **🟡 MEDIA**: Desviaciones menores
- **🟢 BAJA**: Informativas

### Límites de Alarma
- **pH**: < 8.0 o > 10.0
- **Nivel de celda**: < 20% (crítico), < 40% (bajo), > 85% (alto)
- **Flujos**: ±10% del setpoint

## 🔒 Interlocks de Seguridad

- Nivel bajo en cajón de alimentación
- Nivel bajo-bajo en celdas
- Temperatura alta en equipos
- Flujo bajo de agua de sello
- Presión alta de agua de sello

## 💻 Tecnologías Utilizadas

- **HTML5**: Estructura de la aplicación
- **CSS3**: Diseño visual tipo SCADA/HMI
- **JavaScript (Vanilla)**: Lógica de simulación y control
- **Canvas API**: Gráficos de tendencias

## 📁 Estructura de Archivos

```
├── index.html              # Interfaz principal
├── styles.css              # Estilos visuales
├── simulation-engine.js    # Motor de simulación
├── control-logic.js        # Lógica de control
├── ui-controller.js        # Controlador de UI
├── app.js                  # Aplicación principal
├── Contexto inicial.md     # Documentación técnica
└── README.md              # Este archivo
```

## 🎓 Propósito Educativo

Este simulador está diseñado para:
- Entrenamiento de operadores de planta
- Comprensión del proceso de flotación colectiva
- Análisis del impacto de variables operativas
- Práctica de procedimientos de arranque/parada
- Familiarización con sistemas SCADA/HMI

## 📝 Notas Técnicas

- El tiempo de residencia nominal es de ~31 minutos
- La potencia total instalada es de 7,000 kW (28 × 250 kW)
- El circuito procesa 16,708 ts/h de pulpa
- La simulación se actualiza cada segundo

## 🔧 Requisitos del Sistema

- Navegador web moderno (Chrome, Firefox, Edge, Safari)
- JavaScript habilitado
- Resolución mínima recomendada: 1366x768

## 📞 Soporte

Para preguntas o sugerencias sobre el simulador, consulte el documento "Contexto inicial.md" para información técnica detallada.

---

**Desarrollado para la simulación del circuito de flotación colectiva de Las Bambas**

*Versión 1.0 - 2025*
