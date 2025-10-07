/**
 * UI CONTROLLER - Las Bambas Flotation Circuit
 * Controlador de interfaz de usuario y actualización de displays
 */

class UIController {
    constructor() {
        this.trendData = {
            recovery: [],
            pH: [],
            rougherGrade: [],
            scavengerGrade: []
        };
        this.maxTrendPoints = 50;
        this.trendChart = null;
        this.updateInterval = null;
    }
    
    /**
     * Inicializa la interfaz de usuario
     */
    initialize() {
        this.updateDateTime();
        this.initializeTrendChart();
        
        // Actualizar fecha/hora cada segundo
        setInterval(() => this.updateDateTime(), 1000);
        
        // Sincronizar sliders con inputs
        this.syncInputs();
    }
    
    /**
     * Actualiza la fecha y hora en el header
     */
    updateDateTime() {
        const now = new Date();
        const options = { 
            year: 'numeric', 
            month: '2-digit', 
            day: '2-digit', 
            hour: '2-digit', 
            minute: '2-digit', 
            second: '2-digit',
            hour12: false 
        };
        document.getElementById('datetime').textContent = now.toLocaleString('es-PE', options);
    }
    
    /**
     * Sincroniza sliders con inputs numéricos
     */
    syncInputs() {
        // pH
        const pHSlider = document.getElementById('pHSlider');
        const pHValue = document.getElementById('pHValue');
        pHSlider.addEventListener('input', () => pHValue.value = pHSlider.value);
        pHValue.addEventListener('change', () => pHSlider.value = pHValue.value);
        
        // Colector
        const collectorSlider = document.getElementById('collectorSlider');
        const collectorValue = document.getElementById('collectorValue');
        collectorSlider.addEventListener('input', () => collectorValue.value = collectorSlider.value);
        collectorValue.addEventListener('change', () => collectorSlider.value = collectorValue.value);
        
        // Espumante
        const frothSlider = document.getElementById('frothSlider');
        const frothValue = document.getElementById('frothValue');
        frothSlider.addEventListener('input', () => frothValue.value = frothSlider.value);
        frothValue.addEventListener('change', () => frothSlider.value = frothValue.value);
        
        // Diésel
        const dieselSlider = document.getElementById('dieselSlider');
        const dieselValue = document.getElementById('dieselValue');
        dieselSlider.addEventListener('input', () => dieselValue.value = dieselSlider.value);
        dieselValue.addEventListener('change', () => dieselSlider.value = dieselValue.value);
        
        // Ley Cu
        const cuGradeSlider = document.getElementById('cuGradeSlider');
        const cuGradeValue = document.getElementById('cuGradeValue');
        cuGradeSlider.addEventListener('input', () => cuGradeValue.value = cuGradeSlider.value);
        cuGradeValue.addEventListener('change', () => cuGradeSlider.value = cuGradeValue.value);
    }
    
    /**
     * Actualiza el estado de la planta en el header
     */
    updatePlantStatus(state) {
        const indicator = document.getElementById('statusIndicator');
        const statusText = document.getElementById('statusText');
        
        // Remover todas las clases de estado
        indicator.className = 'status-indicator';
        
        switch(state) {
            case 'STOPPED':
                indicator.classList.add('stopped');
                statusText.textContent = 'DETENIDO';
                break;
            case 'STARTING':
                indicator.classList.add('starting');
                statusText.textContent = 'ARRANCANDO';
                break;
            case 'RUNNING':
                indicator.classList.add('running');
                statusText.textContent = 'OPERANDO';
                break;
            case 'STOPPING':
                indicator.classList.add('stopping');
                statusText.textContent = 'DETENIENDO';
                break;
            case 'EMERGENCY':
                indicator.classList.add('emergency');
                statusText.textContent = 'EMERGENCIA';
                break;
        }
    }
    
    /**
     * Actualiza los botones de control según el estado
     */
    updateControlButtons(state) {
        const btnStart = document.getElementById('btnStart');
        const btnStop = document.getElementById('btnStop');
        
        if (state === 'STOPPED') {
            btnStart.disabled = false;
            btnStop.disabled = true;
        } else if (state === 'RUNNING') {
            btnStart.disabled = true;
            btnStop.disabled = false;
        } else {
            btnStart.disabled = true;
            btnStop.disabled = true;
        }
    }
    
    /**
     * Actualiza el balance de masa en el panel izquierdo
     */
    updateBalanceDisplay(results) {
        document.getElementById('rougherConc').textContent = `${results.rougherConc.solids.toFixed(0)} ts/h`;
        document.getElementById('scavengerConc').textContent = `${results.scavengerConc.solids.toFixed(0)} ts/h`;
        document.getElementById('tailings').textContent = `${results.tailings.solids.toFixed(0)} ts/h`;
        document.getElementById('recovery').textContent = `${results.recovery.cu.toFixed(1)} %`;
        
        // Actualizar ley de Cu en alimentación
        document.getElementById('feedCuGrade').textContent = `${simulationEngine.cuGradeFeed.toFixed(2)}% Cu`;
    }
    
    /**
     * Actualiza los streams de productos en el diagrama
     */
    updateProductStreams(results) {
        // Concentrado Rougher
        document.getElementById('rougherFlow').textContent = `${results.rougherConc.solids.toFixed(0)} ts/h`;
        document.getElementById('rougherSolids').textContent = `${results.rougherConc.solidsPercent.toFixed(1)}% Sól.`;
        document.getElementById('rougherGrade').textContent = `${results.rougherConc.cuGrade.toFixed(1)}% Cu`;
        
        // Concentrado Scavenger
        document.getElementById('scavengerFlow').textContent = `${results.scavengerConc.solids.toFixed(0)} ts/h`;
        document.getElementById('scavengerSolids').textContent = `${results.scavengerConc.solidsPercent.toFixed(1)}% Sól.`;
        document.getElementById('scavengerGrade').textContent = `${results.scavengerConc.cuGrade.toFixed(1)}% Cu`;
        
        // Relave Final
        document.getElementById('tailingFlow').textContent = `${results.tailings.solids.toFixed(0)} ts/h`;
        document.getElementById('tailingSolids').textContent = `${results.tailings.solidsPercent.toFixed(1)}% Sól.`;
        document.getElementById('tailingGrade').textContent = `${results.tailings.cuGrade.toFixed(2)}% Cu`;
    }
    
    /**
     * Actualiza el estado visual de las celdas
     */
    updateCellsDisplay() {
        const cells = controlLogic.getAllCells();
        
        cells.forEach(cell => {
            const statusElement = document.getElementById(`status-${cell.line}-${cell.cell}`);
            const levelElement = document.getElementById(`level-${cell.line}-${cell.cell}`);
            
            if (statusElement) {
                statusElement.className = 'cell-status';
                if (cell.state === 'RUNNING') {
                    statusElement.classList.add('running');
                } else if (cell.alarms.length > 0) {
                    statusElement.classList.add('alarm');
                } else {
                    statusElement.classList.add('stopped');
                }
            }
            
            if (levelElement) {
                levelElement.textContent = `${cell.level.toFixed(0)}%`;
            }
        });
    }
    
    /**
     * Actualiza la lista de alarmas
     */
    updateAlarmList() {
        const alarmList = document.getElementById('alarmList');
        const alarms = controlLogic.activeAlarms;
        
        if (alarms.length === 0) {
            alarmList.innerHTML = '<div class="alarm-empty">Sin alarmas activas</div>';
            return;
        }
        
        let html = '';
        alarms.slice(0, 10).forEach(alarm => {
            const timeStr = alarm.timestamp.toLocaleTimeString('es-PE', { hour12: false });
            html += `
                <div class="alarm-item ${alarm.priority.toLowerCase()}" onclick="acknowledgeAlarm(${alarm.id})">
                    <div class="alarm-time">${timeStr}</div>
                    <div class="alarm-message">${alarm.message}</div>
                </div>
            `;
        });
        
        alarmList.innerHTML = html;
    }
    
    /**
     * Actualiza la información del sistema
     */
    updateSystemInfo() {
        const cellsRunning = controlLogic.getRunningCellsCount();
        const totalPower = simulationEngine.calculateTotalPower(cellsRunning);
        const residenceTime = simulationEngine.calculateResidenceTime();
        const operationTime = controlLogic.formatOperationTime();
        
        document.getElementById('cellsRunning').textContent = `${cellsRunning} / 28`;
        document.getElementById('totalPower').textContent = `${totalPower.toFixed(0)} kW`;
        document.getElementById('residenceTime').textContent = `${residenceTime.toFixed(1)} min`;
        document.getElementById('operationTime').textContent = operationTime;
    }
    
    /**
     * Inicializa el gráfico de tendencias
     */
    initializeTrendChart() {
        const canvas = document.getElementById('trendChart');
        this.trendChart = canvas.getContext('2d');
    }
    
    /**
     * Actualiza el gráfico de tendencias
     */
    updateTrendChart() {
        const canvas = document.getElementById('trendChart');
        const ctx = this.trendChart;
        const selectedVariable = document.getElementById('trendVariable').value;
        
        // Limpiar canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const data = this.trendData[selectedVariable];
        if (data.length < 2) return;
        
        // Configuración del gráfico
        const padding = 40;
        const width = canvas.width - 2 * padding;
        const height = canvas.height - 2 * padding;
        
        // Encontrar min y max
        const values = data.map(d => d.value);
        const minValue = Math.min(...values);
        const maxValue = Math.max(...values);
        const range = maxValue - minValue || 1;
        
        // Dibujar ejes
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, canvas.height - padding);
        ctx.lineTo(canvas.width - padding, canvas.height - padding);
        ctx.stroke();
        
        // Dibujar línea de datos
        ctx.strokeStyle = '#00d4ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        data.forEach((point, index) => {
            const x = padding + (index / (this.maxTrendPoints - 1)) * width;
            const y = canvas.height - padding - ((point.value - minValue) / range) * height;
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        
        ctx.stroke();
        
        // Dibujar etiquetas
        ctx.fillStyle = '#ffffff';
        ctx.font = '12px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(maxValue.toFixed(2), padding - 5, padding + 5);
        ctx.fillText(minValue.toFixed(2), padding - 5, canvas.height - padding + 5);
        
        // Etiqueta del valor actual
        if (data.length > 0) {
            const currentValue = data[data.length - 1].value;
            ctx.textAlign = 'left';
            ctx.fillStyle = '#00d4ff';
            ctx.fillText(`Actual: ${currentValue.toFixed(2)}`, canvas.width - padding - 80, padding + 5);
        }
    }
    
    /**
     * Agrega un punto de datos a las tendencias
     */
    addTrendData(results) {
        const timestamp = Date.now();
        
        // Agregar datos
        this.trendData.recovery.push({ time: timestamp, value: results.recovery.cu });
        this.trendData.pH.push({ time: timestamp, value: simulationEngine.pH });
        this.trendData.rougherGrade.push({ time: timestamp, value: results.rougherConc.cuGrade });
        this.trendData.scavengerGrade.push({ time: timestamp, value: results.scavengerConc.cuGrade });
        
        // Limitar número de puntos
        Object.keys(this.trendData).forEach(key => {
            if (this.trendData[key].length > this.maxTrendPoints) {
                this.trendData[key].shift();
            }
        });
        
        this.updateTrendChart();
    }
    
    /**
     * Inicia el ciclo de actualización de la UI
     */
    startUpdateCycle() {
        if (this.updateInterval) return;
        
        this.updateInterval = setInterval(() => {
            // Actualizar estado de la planta
            this.updatePlantStatus(controlLogic.plantState);
            this.updateControlButtons(controlLogic.plantState);
            
            // Si la planta está operando, actualizar simulación
            if (controlLogic.plantState === 'RUNNING') {
                // Ejecutar simulación
                const results = simulationEngine.runSimulation();
                
                // Monitorear condiciones
                controlLogic.monitorConditions({
                    pH: simulationEngine.pH,
                    collector: simulationEngine.collectorDosage,
                    frother: simulationEngine.frotherDosage,
                    diesel: simulationEngine.dieselDosage
                });
                
                // Actualizar displays
                this.updateBalanceDisplay(results);
                this.updateProductStreams(results);
                this.addTrendData(results);
            }
            
            // Actualizar celdas y alarmas siempre
            this.updateCellsDisplay();
            this.updateAlarmList();
            this.updateSystemInfo();
            
            // Limpiar alarmas antiguas
            controlLogic.clearOldAlarms();
            
        }, 1000); // Actualizar cada segundo
    }
    
    /**
     * Detiene el ciclo de actualización
     */
    stopUpdateCycle() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }
    }
}

// Instancia global del controlador de UI
const uiController = new UIController();
