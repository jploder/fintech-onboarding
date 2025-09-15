document.addEventListener('DOMContentLoaded', () => {
  const personaSelect = document.getElementById('personaSelect');
  const includeStep2 = document.getElementById('includeStep2');
  const includeStep3 = document.getElementById('includeStep3');
  const includeStep4 = document.getElementById('includeStep4');
  const goalsSelect = document.getElementById('goalsSelect');
  const industriesSelect = document.getElementById('industriesSelect');
  const cogsSelect = document.getElementById('cogsSelect');
  const saveBtn = document.getElementById('saveBtn');
  const resetBtn = document.getElementById('resetBtn');
  const configPreview = document.getElementById('configPreview');

  // Custom steps UI refs
  const addStepBtn = document.getElementById('addStepBtn');
  const customStepsList = document.getElementById('customStepsList');
  const stepTitle = document.getElementById('stepTitle');
  const stepType = document.getElementById('stepType');
  const assignedPersonas = document.getElementById('assignedPersonas');
  const stepEnabled = document.getElementById('stepEnabled');
  const optionsList = document.getElementById('optionsList');
  const addOptionBtn = document.getElementById('addOptionBtn');
  const saveStepBtn = document.getElementById('saveStepBtn');
  const deleteStepBtn = document.getElementById('deleteStepBtn');

  let config = window.loadConfig();
  let selectedStepId = null;

  // ------- Persona controls -------
  function renderPersonaOptions(){
    personaSelect.innerHTML = '';
    for (const persona of window.DEFAULT_PERSONAS) {
      const opt = document.createElement('option');
      opt.value = persona; opt.textContent = persona;
      personaSelect.appendChild(opt);
    }
  }

  function renderMultiSelect(selectEl, allOptions, selected){
    selectEl.innerHTML = '';
    for (const val of allOptions) {
      const opt = document.createElement('option');
      opt.value = val; opt.textContent = val;
      if (selected.includes(val)) opt.selected = true;
      selectEl.appendChild(opt);
    }
  }

  function getSelectedValues(selectEl){
    return Array.from(selectEl.selectedOptions).map(o => o.value);
  }

  function renderForPersona(persona){
    const p = (config.personas && config.personas[persona]) || { includeStep2: true, includeStep3: true, includeStep4: true, goals: window.DEFAULT_GOALS, industries: window.DEFAULT_INDUSTRIES, cogsOptions: window.DEFAULT_COGS };
    includeStep2.checked = !!p.includeStep2;
    includeStep3.checked = !!p.includeStep3;
    includeStep4.checked = !!p.includeStep4;
    renderMultiSelect(goalsSelect, window.DEFAULT_GOALS, p.goals || []);
    renderMultiSelect(industriesSelect, window.DEFAULT_INDUSTRIES, p.industries || []);
    renderMultiSelect(cogsSelect, window.DEFAULT_COGS, p.cogsOptions || []);
    // Clear selected step when switching personas
    selectedStepId = null;
    renderCustomStepsList();
    renderOptionsEditor([]);
    stepTitle.value = '';
    stepEnabled.checked = true;
    // Clear assigned personas selection
    Array.from(assignedPersonas.options).forEach(option => option.selected = false);
    updatePreview();
  }

  // ------- Custom steps -------
  function renderCustomStepsList(){
    const steps = window.listCustomSteps();
    customStepsList.innerHTML = '';
    if (!steps.length) {
      const empty = document.createElement('div');
      empty.className = 'muted';
      empty.textContent = 'No custom steps yet.';
      customStepsList.appendChild(empty);
      return;
    }
    for (const s of steps) {
      const row = document.createElement('div'); row.className = 'step-row'; row.dataset.id = s.id;
      const title = document.createElement('div'); title.className = 'step-title'; title.textContent = s.title || '(Untitled)';
      const assignedPersonasText = (s.assignedPersonas || []).length > 0 ? 
        ` • Assigned to: ${(s.assignedPersonas || []).join(', ')}` : 
        ' • Not assigned to any persona';
      const meta = document.createElement('div'); meta.className = 'step-meta'; 
      meta.textContent = `${s.type === 'multi' ? 'Multi' : 'Single'} • ${s.options.length} option(s) • ${s.enabled ? 'Enabled' : 'Disabled'}${assignedPersonasText}`;
      row.appendChild(title); row.appendChild(meta);
      row.tabIndex = 0;
      row.addEventListener('click', () => selectStep(s.id));
      row.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectStep(s.id); } });
      if (s.id === selectedStepId) row.classList.add('selected');
      customStepsList.appendChild(row);
    }
  }

  function selectStep(id){
    selectedStepId = id;
    const steps = window.listCustomSteps();
    const s = steps.find(x => x.id === id);
    if (!s) return;
    stepTitle.value = s.title || '';
    stepType.value = s.type === 'multi' ? 'multi' : 'single';
    stepEnabled.checked = s.enabled !== false;
    
    // Set assigned personas
    const assignedPersonasArray = s.assignedPersonas || [];
    Array.from(assignedPersonas.options).forEach(option => {
      option.selected = assignedPersonasArray.includes(option.value);
    });
    
    renderOptionsEditor(s.options || []);
    highlightSelectedRow();
  }

  function highlightSelectedRow(){
    document.querySelectorAll('.step-row').forEach(el => {
      if (el.dataset.id === selectedStepId) el.classList.add('selected'); else el.classList.remove('selected');
    });
  }

  function renderOptionsEditor(options){
    optionsList.innerHTML = '';
    options.slice(0,10).forEach((opt, idx) => {
      const row = document.createElement('div'); row.className = 'option-row';
      const input = document.createElement('input'); input.type = 'text'; input.value = opt; input.maxLength = 80;
      const del = document.createElement('button'); del.className = 'button button-secondary'; del.textContent = 'Remove';
      del.addEventListener('click', () => {
        const steps = window.listCustomSteps();
        const s = steps.find(x => x.id === selectedStepId);
        if (!s) return;
        s.options.splice(idx, 1);
        window.saveCustomSteps(steps);
        renderOptionsEditor(s.options);
        renderCustomStepsList();
        updatePreview();
      });
      input.addEventListener('input', () => {
        const steps = window.listCustomSteps();
        const s = steps.find(x => x.id === selectedStepId);
        if (!s) return;
        s.options[idx] = input.value;
        window.saveCustomSteps(steps);
        updatePreview();
      });
      row.appendChild(input); row.appendChild(del);
      optionsList.appendChild(row);
    });
  }

  addStepBtn.addEventListener('click', () => {
    const steps = window.listCustomSteps();
    const id = window.generateStepId();
    const newStep = { 
      id, 
      title: '', 
      type: 'single', 
      enabled: true, 
      options: [],
      assignedPersonas: [personaSelect.value] // Default to current persona
    };
    steps.push(newStep);
    window.saveCustomSteps(steps);
    renderCustomStepsList();
    selectStep(id);
    updatePreview();
  });

  addOptionBtn.addEventListener('click', () => {
    const steps = window.listCustomSteps();
    const s = steps.find(x => x.id === selectedStepId);
    if (!s) return;
    if (s.options.length >= 10) return;
    s.options.push('');
    window.saveCustomSteps(steps);
    renderOptionsEditor(s.options);
    renderCustomStepsList();
    updatePreview();
  });

  saveStepBtn.addEventListener('click', () => {
    const steps = window.listCustomSteps();
    const s = steps.find(x => x.id === selectedStepId);
    if (!s) return;
    s.title = (stepTitle.value || '').slice(0,140);
    s.type = stepType.value === 'multi' ? 'multi' : 'single';
    s.enabled = !!stepEnabled.checked;
    // Clean options: drop empty strings, limit to 10
    s.options = (s.options || []).map(o => String(o).trim()).filter(Boolean).slice(0,10);
    // Update assigned personas
    s.assignedPersonas = Array.from(assignedPersonas.selectedOptions).map(o => o.value);
    window.saveCustomSteps(steps);
    renderCustomStepsList();
    updatePreview();
    saveStepBtn.textContent = 'Saved'; setTimeout(() => saveStepBtn.textContent = 'Save Step', 1200);
  });

  deleteStepBtn.addEventListener('click', () => {
    if (!selectedStepId) return;
    const steps = window.listCustomSteps().filter(s => s.id !== selectedStepId);
    window.saveCustomSteps(steps);
    selectedStepId = null;
    renderCustomStepsList();
    renderOptionsEditor([]);
    stepTitle.value = '';
    stepEnabled.checked = true;
    // Clear assigned personas selection
    Array.from(assignedPersonas.options).forEach(option => option.selected = false);
    updatePreview();
  });

  function updatePreview(){
    config = window.loadConfig();
    configPreview.textContent = JSON.stringify(config, null, 2);
  }

  // Initial render
  renderPersonaOptions();
  personaSelect.value = window.DEFAULT_PERSONAS[0];
  renderForPersona(personaSelect.value);
  personaSelect.addEventListener('change', () => renderForPersona(personaSelect.value));
  saveBtn.addEventListener('click', () => {
    const persona = personaSelect.value;
    config.personas[persona] = {
      includeStep2: includeStep2.checked,
      includeStep3: includeStep3.checked,
      includeStep4: includeStep4.checked,
      goals: getSelectedValues(goalsSelect),
      industries: getSelectedValues(industriesSelect),
      cogsOptions: getSelectedValues(cogsSelect)
    };
    window.saveConfig(config);
    updatePreview();
    saveBtn.textContent = 'Saved';
    setTimeout(() => saveBtn.textContent = 'Save', 1200);
  });
  resetBtn.addEventListener('click', () => {
    config = window.getDefaultConfig();
    window.saveConfig(config);
    renderForPersona(personaSelect.value);
    renderCustomStepsList();
  });

  renderCustomStepsList();
  updatePreview();
});
