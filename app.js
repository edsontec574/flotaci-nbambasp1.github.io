/**
 * APP.JS - Main Application Controller
 * Controlador principal de la aplicación
 */

// Variables globales para parámetros operativos
let operatingParams = {
    pH: 9.0,
    collector: 30,
    frother: 15,
    diesel: 5,
    cuGrade: 1.5
};

/**
 * Inicialización de la aplicación
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log('Iniciando Simulador de Flotación Colectiva - Las Bambas');
    
    // Inicializar UI
    uiController.initialize();
    
    // Iniciar ciclo de actualización
    uiController.startUpdateCycle();
    
    console.log('Simulador inicializado correctamente');
});

/**
 * Función para iniciar la planta
 */
function startPlant() {
    console.log('Iniciando planta...');
    const success = controlLogic.startPlant();
    
    if (success) {
        uiController.updatePlantStatus('STARTING');
    }
}

/**
 * Función para detener la planta
 */
function stopPlant() {
    console.log('Deteniendo planta...');
    const success = controlLogic.stopPlant();
    
    if (success) {
        uiController.updatePlantStatus('STOPPING');
    }
}

/**
 * Función para parada de emergencia
 */
function emergencyStop() {
    console.log('¡PARADA DE EMERGENCIA!');
    
    // Confirmar acción
    if (confirm('¿Está seguro de activar la PARADA DE EMERGENCIA?\n\nEsta acción detendrá todos los equipos inmediatamente.')) {
        controlLogic.emergencyStop();
        uiController.updatePlantStatus('EMERGENCY');
    }
}

/**
 * Actualiza el pH del circuito
 */
function updatepH(value) {
    operatingParams.pH = parseFloat(value);
    document.getElementById('pHSlider').value = value;
    document.getElementById('pHValue').value = value;
    
    // Actualizar motor de simulación
    simulationEngine.updateOperatingParameters({ pH: operatingParams.pH });
    
    // Verificar si está fuera de rango
    if (operatingParams.pH < 8.0 || operatingParams.pH > 10.0) {
        console.warn(`pH fuera de rango operacional: ${operatingParams.pH}`);
    }
}

/**
 * Actualiza la dosificación de colector
 */
function updateCollector(value) {
    operatingParams.collector = parseFloat(value);
    document.getElementById('collectorSlider').value = value;
    document.getElementById('collectorValue').value = value;
    
    simulationEngine.updateOperatingParameters({ collector: operatingParams.collector });
}

/**
 * Actualiza la dosificación de espumante
 */
function updateFrother(value) {
    operatingParams.frother = parseFloat(value);
    document.getElementById('frothSlider').value = value;
    document.getElementById('frothValue').value = value;
    
    simulationEngine.updateOperatingParameters({ frother: operatingParams.frother });
}

/**
 * Actualiza la dosificación de diésel
 */
function updateDiesel(value) {
    operatingParams.diesel = parseFloat(value);
    document.getElementById('dieselSlider').value = value;
    document.getElementById('dieselValue').value = value;
    
    simulationEngine.updateOperatingParameters({ diesel: operatingParams.diesel });
}

/**
 * Actualiza la ley de cobre en la alimentación
 */
function updateCuGrade(value) {
    operatingParams.cuGrade = parseFloat(value);
    document.getElementById('cuGradeSlider').value = value;
    document.getElementById('cuGradeValue').value = value;
    
    simulationEngine.updateOperatingParameters({ cuGrade: operatingParams.cuGrade });
}

/**
 * Actualiza el gráfico de tendencias cuando se cambia la variable
 */
function updateTrendChart() {
    uiController.updateTrendChart();
}

/**
 * Muestra el detalle de una celda en un modal
 */
function showCellDetail(line, cell) {
    const cellData = controlLogic.getCell(line, cell);
    if (!cellData) return;
    
    // Actualizar contenido del modal
    document.getElementById('modalTitle').textContent = `Detalle de Celda - ${cellData.tag}`;
    document.getElementById('detailTag').textContent = cellData.tag;
    document.getElementById('detailStatus').textContent = cellData.state;
    document.getElementById('detailLevel').textContent = `${cellData.level.toFixed(1)}%`;
    document.getElementById('detailPower').textContent = `${cellData.power.toFixed(0)} kW`;
    document.getElementById('detailAir').textContent = `${cellData.airFlow.toFixed(1)} m³/h`;
    document.getElementById('detailMode').textContent = cellData.mode;
    
    // Aplicar color según estado
    const statusElement = document.getElementById('detailStatus');
    statusElement.style.color = cellData.state === 'RUNNING' ? '#00ff00' : '#666';
    
    // Mostrar modal
    document.getElementById('cellModal').style.display = 'block';
    
    // Guardar referencia a la celda actual
    window.currentCellDetail = { line, cell };
}

/**
 * Cierra el modal de detalle de celda
 */
function closeCellDetail() {
    document.getElementById('cellModal').style.display = 'none';
    window.currentCellDetail = null;
}

/**
 * Cambia el modo de control de una celda (AUTO/MANUAL)
 */
function toggleCellMode() {
    if (!window.currentCellDetail) return;
    
    const { line, cell } = window.currentCellDetail;
    const cellData = controlLogic.getCell(line, cell);
    
    if (cellData) {
        cellData.mode = cellData.mode === 'AUTO' ? 'MANUAL' : 'AUTO';
        document.getElementById('detailMode').textContent = cellData.mode;
        
        controlLogic.addAlarm('LOW', `${cellData.tag}: Modo cambiado a ${cellData.mode}`);
    }
}

/**
 * Ajusta el nivel de una celda
 */
function adjustCellLevel() {
    if (!window.currentCellDetail) return;
    
    const { line, cell } = window.currentCellDetail;
    const cellData = controlLogic.getCell(line, cell);
    
    if (cellData) {
        const newSetpoint = prompt(`Ingrese el nuevo setpoint de nivel para ${cellData.tag}:`, cellData.levelSetpoint);
        
        if (newSetpoint !== null) {
            const value = parseFloat(newSetpoint);
            if (!isNaN(value) && value >= 40 && value <= 85) {
                cellData.levelSetpoint = value;
                controlLogic.addAlarm('LOW', `${cellData.tag}: Setpoint de nivel ajustado a ${value.toFixed(1)}%`);
            } else {
                alert('Valor inválido. El setpoint debe estar entre 40% y 85%.');
            }
        }
    }
}

/**
 * Reconoce una alarma
 */
function acknowledgeAlarm(alarmId) {
    controlLogic.acknowledgeAlarm(alarmId);
    uiController.updateAlarmList();
}

/**
 * Cierra el modal al hacer clic fuera de él
 */
window.onclick = function(event) {
    const modal = document.getElementById('cellModal');
    if (event.target === modal) {
        closeCellDetail();
    }
}

/**
 * Manejo de teclas de atajo
 */
document.addEventListener('keydown', (event) => {
    // ESC para cerrar modal
    if (event.key === 'Escape') {
        closeCellDetail();
    }
    
    // F5 para actualizar (prevenir recarga)
    if (event.key === 'F5') {
        event.preventDefault();
        console.log('Recarga deshabilitada durante operación');
    }
});

// Prevenir cierre accidental de la página si la planta está operando
window.addEventListener('beforeunload', (event) => {
    if (controlLogic.plantState === 'RUNNING') {
        event.preventDefault();
        event.returnValue = '¿Está seguro de salir? La planta está en operación.';
        return event.returnValue;
    }
});
