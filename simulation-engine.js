/**
 * SIMULATION ENGINE - Las Bambas Flotation Circuit
 * Motor de simulación para el circuito de flotación colectiva
 * Maneja balances de masa, metalúrgicos y cinética de flotación
 */

class SimulationEngine {
    constructor() {
        // Parámetros de alimentación
        this.feedSolidsFlow = 6340; // ts/h
        this.feedSolidsPercent = 38.0; // %
        this.feedPulpFlow = 16708; // ts/h
        this.feedWaterFlow = 10368; // ts/h
        
        // Parámetros operativos (valores por defecto)
        this.pH = 9.0;
        this.collectorDosage = 30; // g/t
        this.frotherDosage = 15; // g/t
        this.dieselDosage = 5; // g/t
        this.cuGradeFeed = 1.5; // % Cu
        this.moGradeFeed = 0.02; // % Mo
        
        // Parámetros cinéticos - Componente rápido y lento
        this.kineticParams = {
            rougher: {
                fast: { k: 1.5, rmax: 0.70 }, // Constante cinética rápida
                slow: { k: 0.2, rmax: 0.25 }  // Constante cinética lenta
            },
            scavenger: {
                fast: { k: 0.8, rmax: 0.60 },
                slow: { k: 0.15, rmax: 0.20 }
            },
            gangue: { k: 0.01, rmax: 0.05 } // Arrastre no selectivo
        };
        
        // Configuración del circuito
        this.numLines = 4;
        this.cellsPerLine = 7;
        this.rougherCellsPerLine = 2;
        this.scavengerCellsPerLine = 5;
        this.cellVolume = 257; // m³
        this.cellPower = 250; // kW
        
        // Tiempo de residencia
        this.residenceTime = 31; // minutos
        
        // Resultados de simulación
        this.results = {
            rougherConc: { solids: 352, solidsPercent: 27.0, cuGrade: 12.5, moGrade: 0.15 },
            scavengerConc: { solids: 404, solidsPercent: 15.9, cuGrade: 6.8, moGrade: 0.08 },
            tailings: { solids: 5584, solidsPercent: 43.4, cuGrade: 0.39, moGrade: 0.01 },
            recovery: { cu: 85.5, mo: 78.0 }
        };
    }
    
    /**
     * Actualiza parámetros operativos
     */
    updateOperatingParameters(params) {
        if (params.pH !== undefined) this.pH = params.pH;
        if (params.collector !== undefined) this.collectorDosage = params.collector;
        if (params.frother !== undefined) this.frotherDosage = params.frother;
        if (params.diesel !== undefined) this.dieselDosage = params.diesel;
        if (params.cuGrade !== undefined) this.cuGradeFeed = params.cuGrade;
    }
    
    /**
     * Calcula la recuperación basada en cinética de flotación
     * Modelo de dos componentes (rápido y lento)
     */
    calculateRecovery(stage, time) {
        const params = this.kineticParams[stage];
        
        // Recuperación componente rápido: R = Rmax * (1 - exp(-k*t))
        const recoveryFast = params.fast.rmax * (1 - Math.exp(-params.fast.k * time));
        
        // Recuperación componente lento
        const recoverySlow = params.slow.rmax * (1 - Math.exp(-params.slow.k * time));
        
        // Recuperación total
        return recoveryFast + recoverySlow;
    }
    
    /**
     * Calcula el factor de eficiencia basado en pH
     * pH óptimo: 9.0, rango operacional: 8.0 - 10.0
     */
    calculatepHEfficiency() {
        const optimalPH = 9.0;
        const deviation = Math.abs(this.pH - optimalPH);
        
        if (this.pH < 8.0 || this.pH > 10.0) {
            // Fuera del rango operacional - penalización severa
            return 0.6 - (deviation * 0.05);
        } else {
            // Dentro del rango - penalización leve
            return 1.0 - (deviation * 0.03);
        }
    }
    
    /**
     * Calcula el factor de eficiencia basado en dosificación de reactivos
     */
    calculateReagentEfficiency() {
        // Valores óptimos
        const optimalCollector = 30;
        const optimalFrother = 15;
        const optimalDiesel = 5;
        
        // Calcular desviaciones normalizadas
        const collectorFactor = 1.0 - Math.abs(this.collectorDosage - optimalCollector) / 100;
        const frotherFactor = 1.0 - Math.abs(this.frotherDosage - optimalFrother) / 50;
        const dieselFactor = 1.0 - Math.abs(this.dieselDosage - optimalDiesel) / 30;
        
        // Promedio ponderado (colector tiene mayor peso)
        return (collectorFactor * 0.5 + frotherFactor * 0.3 + dieselFactor * 0.2);
    }
    
    /**
     * Ejecuta la simulación completa del circuito
     */
    runSimulation() {
        // Calcular factores de eficiencia
        const pHEfficiency = this.calculatepHEfficiency();
        const reagentEfficiency = this.calculateReagentEfficiency();
        const overallEfficiency = pHEfficiency * reagentEfficiency;
        
        // Masa de cobre en la alimentación
        const cuMassFeed = this.feedSolidsFlow * (this.cuGradeFeed / 100);
        const moMassFeed = this.feedSolidsFlow * (this.moGradeFeed / 100);
        
        // Tiempo de residencia por etapa
        const rougherTime = (this.rougherCellsPerLine * this.cellVolume * this.numLines) / 
                           (this.feedPulpFlow / 60); // minutos
        const scavengerTime = (this.scavengerCellsPerLine * this.cellVolume * this.numLines) / 
                             (this.feedPulpFlow / 60); // minutos
        
        // Calcular recuperaciones base
        const rougherRecoveryBase = this.calculateRecovery('rougher', rougherTime);
        const scavengerRecoveryBase = this.calculateRecovery('scavenger', scavengerTime);
        
        // Aplicar eficiencias
        const rougherRecovery = rougherRecoveryBase * overallEfficiency;
        const scavengerRecovery = scavengerRecoveryBase * overallEfficiency * 0.85; // Scavenger es menos eficiente
        
        // Calcular masa de cobre recuperada en cada etapa
        const cuMassRougher = cuMassFeed * rougherRecovery;
        const cuMassScavenger = (cuMassFeed - cuMassRougher) * scavengerRecovery;
        const cuMassTailings = cuMassFeed - cuMassRougher - cuMassScavenger;
        
        // Calcular flujos de sólidos (basado en balance de masa de referencia)
        const rougherSolidsFlow = 352 * (cuMassRougher / (cuMassFeed * 0.37)); // Ajuste proporcional
        const scavengerSolidsFlow = 404 * (cuMassScavenger / (cuMassFeed * 0.28));
        const tailingsSolidsFlow = this.feedSolidsFlow - rougherSolidsFlow - scavengerSolidsFlow;
        
        // Calcular leyes
        const rougherCuGrade = (cuMassRougher / rougherSolidsFlow) * 100;
        const scavengerCuGrade = (cuMassScavenger / scavengerSolidsFlow) * 100;
        const tailingsCuGrade = (cuMassTailings / tailingsSolidsFlow) * 100;
        
        // Calcular recuperación global
        const globalRecovery = ((cuMassRougher + cuMassScavenger) / cuMassFeed) * 100;
        
        // Calcular molibdeno (simplificado - misma recuperación relativa)
        const moRecoveryRatio = globalRecovery / 100;
        const moMassRougher = moMassFeed * rougherRecovery * 0.9; // Mo tiene menor recuperación
        const moMassScavenger = (moMassFeed - moMassRougher) * scavengerRecovery * 0.85;
        const moMassTailings = moMassFeed - moMassRougher - moMassScavenger;
        
        const rougherMoGrade = (moMassRougher / rougherSolidsFlow) * 100;
        const scavengerMoGrade = (moMassScavenger / scavengerSolidsFlow) * 100;
        const tailingsMoGrade = (moMassTailings / tailingsSolidsFlow) * 100;
        const moGlobalRecovery = ((moMassRougher + moMassScavenger) / moMassFeed) * 100;
        
        // Calcular porcentajes de sólidos (basado en balance hídrico)
        const rougherSolidsPercent = 27.0 + (overallEfficiency - 1.0) * 2; // Varía con eficiencia
        const scavengerSolidsPercent = 15.9 + (overallEfficiency - 1.0) * 1.5;
        const tailingsSolidsPercent = 43.4 - (overallEfficiency - 1.0) * 1;
        
        // Actualizar resultados
        this.results = {
            rougherConc: {
                solids: Math.max(200, Math.min(500, rougherSolidsFlow)),
                solidsPercent: Math.max(20, Math.min(35, rougherSolidsPercent)),
                cuGrade: Math.max(8, Math.min(18, rougherCuGrade)),
                moGrade: Math.max(0.05, Math.min(0.25, rougherMoGrade))
            },
            scavengerConc: {
                solids: Math.max(250, Math.min(600, scavengerSolidsFlow)),
                solidsPercent: Math.max(12, Math.min(22, scavengerSolidsPercent)),
                cuGrade: Math.max(3, Math.min(10, scavengerCuGrade)),
                moGrade: Math.max(0.03, Math.min(0.15, scavengerMoGrade))
            },
            tailings: {
                solids: Math.max(5000, Math.min(6000, tailingsSolidsFlow)),
                solidsPercent: Math.max(35, Math.min(50, tailingsSolidsPercent)),
                cuGrade: Math.max(0.2, Math.min(0.8, tailingsCuGrade)),
                moGrade: Math.max(0.005, Math.min(0.03, tailingsMoGrade))
            },
            recovery: {
                cu: Math.max(70, Math.min(95, globalRecovery)),
                mo: Math.max(65, Math.min(90, moGlobalRecovery))
            },
            efficiency: {
                pH: pHEfficiency,
                reagent: reagentEfficiency,
                overall: overallEfficiency
            }
        };
        
        return this.results;
    }
    
    /**
     * Obtiene los resultados actuales de la simulación
     */
    getResults() {
        return this.results;
    }
    
    /**
     * Calcula el tiempo de residencia actual
     */
    calculateResidenceTime() {
        const totalVolume = this.cellVolume * this.cellsPerLine * this.numLines;
        const residenceTime = (totalVolume / this.feedPulpFlow) * 60; // minutos
        return residenceTime;
    }
    
    /**
     * Calcula la potencia total consumida
     */
    calculateTotalPower(cellsRunning) {
        return cellsRunning * this.cellPower;
    }
}

// Instancia global del motor de simulación
const simulationEngine = new SimulationEngine();
