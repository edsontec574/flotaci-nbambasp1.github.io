/**
 * CONTROL LOGIC - Las Bambas Flotation Circuit
 * Lógica de control para arranque, parada, interlocks y alarmas
 */

class ControlLogic {
    constructor() {
        // Estados de la planta
        this.plantState = 'STOPPED'; // STOPPED, STARTING, RUNNING, STOPPING, EMERGENCY
        this.startupSequence = [];
        this.currentSequenceStep = 0;
        
        // Estado de las celdas (28 celdas)
        this.cells = [];
        for (let line = 1; line <= 4; line++) {
            for (let cell = 1; cell <= 7; cell++) {
                this.cells.push({
                    line: line,
                    cell: cell,
                    tag: this.getCellTag(line, cell),
                    type: cell <= 2 ? 'ROUGHER' : 'SCAVENGER',
                    state: 'STOPPED', // STOPPED, STARTING, RUNNING, STOPPING
                    level: 50, // %
                    levelSetpoint: 70, // %
                    power: 0, // kW
                    airFlow: 0, // m³/h
                    mode: 'AUTO', // AUTO, MANUAL
                    alarms: []
                });
            }
        }
        
        // Alarmas activas
        this.activeAlarms = [];
        this.alarmIdCounter = 0;
        
        // Interlocks
        this.interlocks = {
            lowFeedLevel: false,
            lowCellLevel: false,
            highTemperature: false,
            lowSealWater: false,
            emergencyStop: false
        };
        
        // Tiempos de operación
        this.operationStartTime = null;
        this.operationTime = 0;
    }
    
    /**
     * Genera el TAG de una celda
     */
    getCellTag(line, cell) {
        const cellNumber = (line - 1) * 7 + cell;
        const prefix = cell <= 2 ? 'FTR' : 'FTS';
        return `0330-${prefix}-${String(cellNumber).padStart(4, '0')}`;
    }
    
    /**
     * Inicia la secuencia de arranque de la planta
     */
    startPlant() {
        if (this.plantState !== 'STOPPED') {
            this.addAlarm('MEDIUM', 'No se puede iniciar: La planta no está detenida');
            return false;
        }
        
        // Verificar interlocks
        if (this.checkInterlocks()) {
            this.addAlarm('CRITICAL', 'No se puede iniciar: Interlocks activos');
            return false;
        }
        
        this.plantState = 'STARTING';
        this.currentSequenceStep = 0;
        this.operationStartTime = Date.now();
        
        // Crear secuencia de arranque (contra-corriente)
        this.startupSequence = [
            { step: 1, description: 'Llenando celdas con agua (50%)', duration: 3000 },
            { step: 2, description: 'Verificando válvulas dardo cerradas', duration: 2000 },
            { step: 3, description: 'Iniciando agitadores Scavenger (Línea 4)', duration: 2000 },
            { step: 4, description: 'Iniciando agitadores Scavenger (Línea 3)', duration: 2000 },
            { step: 5, description: 'Iniciando agitadores Scavenger (Línea 2)', duration: 2000 },
            { step: 6, description: 'Iniciando agitadores Scavenger (Línea 1)', duration: 2000 },
            { step: 7, description: 'Iniciando agitadores Rougher (Línea 4)', duration: 2000 },
            { step: 8, description: 'Iniciando agitadores Rougher (Línea 3)', duration: 2000 },
            { step: 9, description: 'Iniciando agitadores Rougher (Línea 2)', duration: 2000 },
            { step: 10, description: 'Iniciando agitadores Rougher (Línea 1)', duration: 2000 },
            { step: 11, description: 'Introduciendo pulpa al circuito', duration: 3000 },
            { step: 12, description: 'Estabilizando niveles de pulpa', duration: 3000 },
            { step: 13, description: 'Iniciando dosificación de reactivos', duration: 2000 },
            { step: 14, description: 'Planta en operación normal', duration: 1000 }
        ];
        
        this.executeStartupSequence();
        return true;
    }
    
    /**
     * Ejecuta la secuencia de arranque paso a paso
     */
    executeStartupSequence() {
        if (this.currentSequenceStep >= this.startupSequence.length) {
            this.plantState = 'RUNNING';
            this.addAlarm('LOW', 'Planta iniciada correctamente');
            return;
        }
        
        const currentStep = this.startupSequence[this.currentSequenceStep];
        console.log(`Ejecutando paso ${currentStep.step}: ${currentStep.description}`);
        
        // Ejecutar acciones específicas según el paso
        this.executeStepActions(currentStep.step);
        
        // Programar siguiente paso
        setTimeout(() => {
            this.currentSequenceStep++;
            if (this.plantState === 'STARTING') {
                this.executeStartupSequence();
            }
        }, currentStep.duration);
    }
    
    /**
     * Ejecuta acciones específicas de cada paso de arranque
     */
    executeStepActions(step) {
        switch(step) {
            case 1: // Llenando celdas
                this.cells.forEach(cell => {
                    cell.level = 50;
                });
                break;
                
            case 3: // Scavenger Línea 4
                this.startCellsInLine(4, 'SCAVENGER');
                break;
            case 4: // Scavenger Línea 3
                this.startCellsInLine(3, 'SCAVENGER');
                break;
            case 5: // Scavenger Línea 2
                this.startCellsInLine(2, 'SCAVENGER');
                break;
            case 6: // Scavenger Línea 1
                this.startCellsInLine(1, 'SCAVENGER');
                break;
                
            case 7: // Rougher Línea 4
                this.startCellsInLine(4, 'ROUGHER');
                break;
            case 8: // Rougher Línea 3
                this.startCellsInLine(3, 'ROUGHER');
                break;
            case 9: // Rougher Línea 2
                this.startCellsInLine(2, 'ROUGHER');
                break;
            case 10: // Rougher Línea 1
                this.startCellsInLine(1, 'ROUGHER');
                break;
                
            case 11: // Introduciendo pulpa
                this.cells.forEach(cell => {
                    cell.level = 60 + Math.random() * 10;
                });
                break;
                
            case 12: // Estabilizando niveles
                this.cells.forEach(cell => {
                    cell.level = cell.levelSetpoint + (Math.random() - 0.5) * 5;
                });
                break;
                
            case 13: // Dosificación de reactivos
                // Los reactivos ya están configurados en el panel de control
                break;
        }
    }
    
    /**
     * Inicia las celdas de una línea específica y tipo
     */
    startCellsInLine(line, type) {
        this.cells.forEach(cell => {
            if (cell.line === line && cell.type === type) {
                cell.state = 'RUNNING';
                cell.power = 250; // kW
                cell.airFlow = 180 + Math.random() * 40; // m³/h
            }
        });
    }
    
    /**
     * Detiene la planta de forma normal
     */
    stopPlant() {
        if (this.plantState !== 'RUNNING') {
            this.addAlarm('MEDIUM', 'No se puede detener: La planta no está en operación');
            return false;
        }
        
        this.plantState = 'STOPPING';
        this.executeShutdownSequence();
        return true;
    }
    
    /**
     * Ejecuta la secuencia de parada (flujo directo)
     */
    executeShutdownSequence() {
        const shutdownSteps = [
            { delay: 0, action: () => this.addAlarm('LOW', 'Iniciando secuencia de parada') },
            { delay: 2000, action: () => this.stopCellsInLine(1, 'ROUGHER') },
            { delay: 3000, action: () => this.stopCellsInLine(2, 'ROUGHER') },
            { delay: 4000, action: () => this.stopCellsInLine(3, 'ROUGHER') },
            { delay: 5000, action: () => this.stopCellsInLine(4, 'ROUGHER') },
            { delay: 6000, action: () => this.stopCellsInLine(1, 'SCAVENGER') },
            { delay: 7000, action: () => this.stopCellsInLine(2, 'SCAVENGER') },
            { delay: 8000, action: () => this.stopCellsInLine(3, 'SCAVENGER') },
            { delay: 9000, action: () => this.stopCellsInLine(4, 'SCAVENGER') },
            { delay: 10000, action: () => {
                this.plantState = 'STOPPED';
                this.addAlarm('LOW', 'Planta detenida correctamente');
                this.operationStartTime = null;
            }}
        ];
        
        shutdownSteps.forEach(step => {
            setTimeout(step.action, step.delay);
        });
    }
    
    /**
     * Detiene las celdas de una línea específica y tipo
     */
    stopCellsInLine(line, type) {
        this.cells.forEach(cell => {
            if (cell.line === line && cell.type === type) {
                cell.state = 'STOPPED';
                cell.power = 0;
                cell.airFlow = 0;
            }
        });
    }
    
    /**
     * Parada de emergencia
     */
    emergencyStop() {
        this.plantState = 'EMERGENCY';
        this.interlocks.emergencyStop = true;
        
        // Detener todas las celdas inmediatamente
        this.cells.forEach(cell => {
            cell.state = 'STOPPED';
            cell.power = 0;
            cell.airFlow = 0;
        });
        
        this.addAlarm('CRITICAL', '¡PARADA DE EMERGENCIA ACTIVADA!');
        
        // Después de 5 segundos, cambiar a estado detenido
        setTimeout(() => {
            this.plantState = 'STOPPED';
            this.interlocks.emergencyStop = false;
            this.operationStartTime = null;
        }, 5000);
    }
    
    /**
     * Verifica interlocks antes de arrancar
     */
    checkInterlocks() {
        return this.interlocks.lowFeedLevel || 
               this.interlocks.lowCellLevel || 
               this.interlocks.highTemperature || 
               this.interlocks.lowSealWater ||
               this.interlocks.emergencyStop;
    }
    
    /**
     * Monitorea las condiciones operativas y genera alarmas
     */
    monitorConditions(operatingParams) {
        if (this.plantState !== 'RUNNING') return;
        
        // Verificar pH
        if (operatingParams.pH < 8.0) {
            this.addAlarm('HIGH', `pH bajo: ${operatingParams.pH.toFixed(2)} (Mín: 8.0)`);
        } else if (operatingParams.pH > 10.0) {
            this.addAlarm('HIGH', `pH alto: ${operatingParams.pH.toFixed(2)} (Máx: 10.0)`);
        }
        
        // Verificar niveles de celdas
        this.cells.forEach(cell => {
            if (cell.state === 'RUNNING') {
                if (cell.level < 20) {
                    this.addAlarm('CRITICAL', `${cell.tag}: Nivel bajo crítico (${cell.level.toFixed(1)}%)`);
                    this.interlocks.lowCellLevel = true;
                    cell.state = 'STOPPED';
                    cell.power = 0;
                } else if (cell.level < 40) {
                    this.addAlarm('HIGH', `${cell.tag}: Nivel bajo (${cell.level.toFixed(1)}%)`);
                } else if (cell.level > 85) {
                    this.addAlarm('MEDIUM', `${cell.tag}: Nivel alto (${cell.level.toFixed(1)}%)`);
                }
            }
        });
        
        // Simular variaciones aleatorias en niveles
        this.cells.forEach(cell => {
            if (cell.state === 'RUNNING') {
                const variation = (Math.random() - 0.5) * 2;
                cell.level = Math.max(30, Math.min(85, cell.level + variation));
            }
        });
    }
    
    /**
     * Agrega una alarma al sistema
     */
    addAlarm(priority, message) {
        const alarm = {
            id: this.alarmIdCounter++,
            priority: priority, // CRITICAL, HIGH, MEDIUM, LOW
            message: message,
            timestamp: new Date(),
            acknowledged: false
        };
        
        // Evitar duplicados recientes (últimos 5 segundos)
        const recentDuplicate = this.activeAlarms.find(a => 
            a.message === message && 
            (Date.now() - a.timestamp.getTime()) < 5000
        );
        
        if (!recentDuplicate) {
            this.activeAlarms.unshift(alarm);
            
            // Limitar a 50 alarmas
            if (this.activeAlarms.length > 50) {
                this.activeAlarms = this.activeAlarms.slice(0, 50);
            }
        }
    }
    
    /**
     * Reconoce una alarma
     */
    acknowledgeAlarm(alarmId) {
        const alarm = this.activeAlarms.find(a => a.id === alarmId);
        if (alarm) {
            alarm.acknowledged = true;
        }
    }
    
    /**
     * Limpia alarmas reconocidas antiguas
     */
    clearOldAlarms() {
        const fiveMinutesAgo = Date.now() - (5 * 60 * 1000);
        this.activeAlarms = this.activeAlarms.filter(alarm => 
            !alarm.acknowledged || alarm.timestamp.getTime() > fiveMinutesAgo
        );
    }
    
    /**
     * Obtiene el estado de una celda específica
     */
    getCell(line, cell) {
        return this.cells.find(c => c.line === line && c.cell === cell);
    }
    
    /**
     * Obtiene todas las celdas
     */
    getAllCells() {
        return this.cells;
    }
    
    /**
     * Obtiene el número de celdas en operación
     */
    getRunningCellsCount() {
        return this.cells.filter(c => c.state === 'RUNNING').length;
    }
    
    /**
     * Calcula el tiempo de operación
     */
    getOperationTime() {
        if (this.operationStartTime && this.plantState === 'RUNNING') {
            return Date.now() - this.operationStartTime;
        }
        return 0;
    }
    
    /**
     * Formatea el tiempo de operación
     */
    formatOperationTime() {
        const ms = this.getOperationTime();
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        
        return `${String(hours).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
    }
}

// Instancia global de la lógica de control
const controlLogic = new ControlLogic();
