;(function(){
  const STORAGE_KEY = 'onboardingAdminConfig';
  const CONFIG_VERSION = '2.0'; // Version for persona-specific custom steps

  const DEFAULT_PERSONAS = ['Buyer','Supplier','Funder','Reseller'];
  const DEFAULT_GOALS = [
    'Free up working capital',
    'Extend payment terms',
    'Pay suppliers early',
    'AP Automation',
    'Get paid early',
    'Other'
  ];
  const DEFAULT_INDUSTRIES = [
    'Transportation',
    'Food and beverage',
    'Construction',
    'Retail',
    'Healthcare',
    'Manufacturing',
    'Technology',
    'Energy',
    'Education',
    'Hospitality',
    'Other'
  ];
  const DEFAULT_COGS = [
    '<$10M',
    '$10M-$20M',
    '$20M-$50M',
    '$50M+'
  ];

  function getDefaultConfig(){
    const personas = {};
    for (const persona of DEFAULT_PERSONAS) {
      personas[persona] = {
        includeStep2: true,
        includeStep3: true,
        includeStep4: true,
        goals: [...DEFAULT_GOALS],
        industries: [...DEFAULT_INDUSTRIES],
        cogsOptions: [...DEFAULT_COGS],
        customSteps: [] // {id,title,type:'single'|'multi', options:[string], enabled:true, assignedPersonas:[string]}
      };
    }
    return {
      version: CONFIG_VERSION,
      personas,
      customSteps: [] // {id,title,type:'single'|'multi', options:[string], enabled:true, assignedPersonas:[string]}
    };
  }

  function normalizeConfig(rawObj){
    // Backward compatibility: older shape was a map of persona -> config
    const isOldShape = rawObj && DEFAULT_PERSONAS.some(p => Object.prototype.hasOwnProperty.call(rawObj, p));
    if (isOldShape) {
      return { version: CONFIG_VERSION, personas: rawObj, customSteps: [] };
    }
    const base = getDefaultConfig();
    const cfg = { ...base, ...(rawObj || {}) };
    cfg.personas = { ...base.personas, ...((rawObj && rawObj.personas) || {}) };
    
    // Check if this is an old version that needs migration
    const needsMigration = !cfg.version || cfg.version !== CONFIG_VERSION;
    
    // Ensure each persona has proper structure (without customSteps array)
    for (const persona of DEFAULT_PERSONAS) {
      if (!cfg.personas[persona]) {
        cfg.personas[persona] = {
          includeStep2: true,
          includeStep3: true,
          includeStep4: true,
          goals: [...DEFAULT_GOALS],
          industries: [...DEFAULT_INDUSTRIES],
          cogsOptions: [...DEFAULT_COGS]
        };
      }
      // Remove old customSteps from persona config
      delete cfg.personas[persona].customSteps;
    }
    
    // Migrate persona-specific custom steps to global list with persona assignments
    if (needsMigration) {
      const migratedSteps = [];
      const stepIdMap = new Map(); // To avoid duplicates
      
      // Collect all custom steps from personas and assign them to their respective personas
      for (const persona of DEFAULT_PERSONAS) {
        const personaSteps = rawObj?.personas?.[persona]?.customSteps || [];
        for (const step of personaSteps) {
          if (step && step.id) {
            if (!stepIdMap.has(step.id)) {
              const migratedStep = {
                id: step.id,
                title: String(step.title || '').slice(0,140),
                type: step.type === 'multi' ? 'multi' : 'single',
                enabled: step.enabled !== false,
                options: Array.isArray(step.options) ? step.options.slice(0,10).map(o => String(o).slice(0,80)) : [],
                assignedPersonas: [persona]
              };
              stepIdMap.set(step.id, migratedStep);
              migratedSteps.push(migratedStep);
            } else {
              // If step already exists, add this persona to its assigned personas
              const existingStep = stepIdMap.get(step.id);
              if (!existingStep.assignedPersonas.includes(persona)) {
                existingStep.assignedPersonas.push(persona);
              }
            }
          }
        }
      }
      
      // Add any existing global custom steps (assign to all personas by default)
      const globalSteps = Array.isArray(cfg.customSteps) ? cfg.customSteps : [];
      for (const step of globalSteps) {
        if (step && step.id && !stepIdMap.has(step.id)) {
          const migratedStep = {
            id: step.id,
            title: String(step.title || '').slice(0,140),
            type: step.type === 'multi' ? 'multi' : 'single',
            enabled: step.enabled !== false,
            options: Array.isArray(step.options) ? step.options.slice(0,10).map(o => String(o).slice(0,80)) : [],
            assignedPersonas: [...DEFAULT_PERSONAS] // Assign to all personas by default
          };
          stepIdMap.set(step.id, migratedStep);
          migratedSteps.push(migratedStep);
        }
      }
      
      cfg.customSteps = migratedSteps;
    }
    
    // Sanitize global custom steps
    if (!Array.isArray(cfg.customSteps)) cfg.customSteps = [];
    cfg.customSteps = cfg.customSteps.map(s => ({
      id: s.id || generateStepId(),
      title: String(s.title || '').slice(0,140),
      type: s.type === 'multi' ? 'multi' : 'single',
      enabled: s.enabled !== false,
      options: Array.isArray(s.options) ? s.options.slice(0,10).map(o => String(o).slice(0,80)) : [],
      assignedPersonas: Array.isArray(s.assignedPersonas) ? s.assignedPersonas.filter(p => DEFAULT_PERSONAS.includes(p)) : []
    }));
    
    cfg.version = CONFIG_VERSION; // Ensure version is set
    return cfg;
  }

  function loadConfig(){
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const def = getDefaultConfig();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(def));
        return def;
      }
      const parsed = JSON.parse(raw);
      const normalized = normalizeConfig(parsed);
      // Only save if there were changes (to avoid unnecessary writes)
      if (JSON.stringify(parsed) !== JSON.stringify(normalized)) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      }
      return normalized;
    } catch (e) {
      const def = getDefaultConfig();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(def));
      return def;
    }
  }

  function saveConfig(cfg){
    const normalized = normalizeConfig(cfg || {});
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  }

  function getPersonaConfig(persona){
    const cfg = loadConfig();
    return (cfg.personas && cfg.personas[persona]) || { includeStep2: true, includeStep3: true, includeStep4: true, goals: DEFAULT_GOALS, industries: DEFAULT_INDUSTRIES, cogsOptions: DEFAULT_COGS, customSteps: [] };
  }

  function listCustomSteps(){
    const cfg = loadConfig();
    return cfg.customSteps || [];
  }

  function saveCustomSteps(steps){
    const cfg = loadConfig();
    cfg.customSteps = Array.isArray(steps) ? steps : [];
    saveConfig(cfg);
    return cfg.customSteps;
  }

  function listCustomStepsForPersona(persona){
    const cfg = loadConfig();
    return (cfg.customSteps || []).filter(step => 
      step.enabled !== false && 
      (step.assignedPersonas || []).includes(persona)
    );
  }

  function saveCustomStepsForPersona(persona, steps){
    // This function is now deprecated - use saveCustomSteps instead
    // But we'll keep it for backward compatibility
    const cfg = loadConfig();
    if (!Array.isArray(cfg.customSteps)) cfg.customSteps = [];
    
    // Update steps that are assigned to this persona
    for (const step of steps) {
      const existingStep = cfg.customSteps.find(s => s.id === step.id);
      if (existingStep) {
        // Update existing step
        Object.assign(existingStep, step);
        if (!existingStep.assignedPersonas) existingStep.assignedPersonas = [];
        if (!existingStep.assignedPersonas.includes(persona)) {
          existingStep.assignedPersonas.push(persona);
        }
      } else {
        // Add new step
        const newStep = { ...step, assignedPersonas: [persona] };
        cfg.customSteps.push(newStep);
      }
    }
    
    saveConfig(cfg);
    return steps;
  }

  function generateStepId(){
    return 'cs_' + Math.random().toString(36).slice(2,8) + Date.now().toString(36).slice(-4);
  }

  // Helper function to add predefined steps
  function addPredefinedStep(stepData){
    const steps = listCustomSteps();
    const existingStep = steps.find(s => s.title === stepData.title);
    if (existingStep) {
      console.log('Step already exists:', existingStep.title);
      return existingStep;
    }
    const newStep = {
      id: generateStepId(),
      title: stepData.title,
      type: stepData.type || 'single',
      enabled: stepData.enabled !== false,
      options: stepData.options || [],
      assignedPersonas: stepData.assignedPersonas || [...DEFAULT_PERSONAS]
    };
    steps.push(newStep);
    saveCustomSteps(steps);
    console.log('✅ Step added:', newStep.title);
    return newStep;
  }

  window.DEFAULT_PERSONAS = DEFAULT_PERSONAS;
  window.DEFAULT_GOALS = DEFAULT_GOALS;
  window.DEFAULT_INDUSTRIES = DEFAULT_INDUSTRIES;
  window.DEFAULT_COGS = DEFAULT_COGS;
  window.getDefaultConfig = getDefaultConfig;
  window.loadConfig = loadConfig;
  window.saveConfig = saveConfig;
  window.getPersonaConfig = getPersonaConfig;
  window.listCustomSteps = listCustomSteps;
  window.saveCustomSteps = saveCustomSteps;
  window.listCustomStepsForPersona = listCustomStepsForPersona;
  window.saveCustomStepsForPersona = saveCustomStepsForPersona;
  window.generateStepId = generateStepId;
  window.addPredefinedStep = addPredefinedStep;
})();
