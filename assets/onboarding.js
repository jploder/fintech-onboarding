document.addEventListener('DOMContentLoaded', () => {
  const stepContainer = document.getElementById('stepContainer');
  const backBtn = document.getElementById('backBtn');
  const nextBtn = document.getElementById('nextBtn');
  const progressBar = document.getElementById('progressBar');
  const progressLabel = document.getElementById('progressLabel');
  const progressRemaining = document.getElementById('progressRemaining');

  const answers = { persona: null, goals: [], industry: null, cogs: null };
  let steps = ['persona','goals','industry','cogs'];
  let currentStepIndex = 0;

  const personaIcon = { 'Buyer': '🛒', 'Supplier': '🏭', 'Funder': '💰', 'Reseller': '🔁' };
  const goalIcon = {
    'Free up working capital': '💵', 'Extend payment terms': '⏱️', 'Pay suppliers early': '⏩',
    'AP Automation': '🤖', 'Get paid early': '⚡', 'Other': '🧩'
  };
  const industryIcon = {
    'Transportation': '🚚', 'Food and beverage': '🍽️', 'Construction': '🏗️', 'Retail': '🛍️',
    'Healthcare': '🏥', 'Manufacturing': '🏭', 'Technology': '💻', 'Energy': '⚡', 'Education': '🎓', 'Hospitality': '🏨', 'Other': '🧩'
  };
  const cogsIcon = {
    '<$10M': '💰', '$10M-$20M': '💵', '$20M-$50M': '💸', '$50M+': '🏦'
  };

  function computeEffectiveSteps(){
    const base = ['persona'];
    if (answers.persona) {
      const personaCfg = window.getPersonaConfig(answers.persona);
      if (personaCfg.includeStep2) base.push('goals');
      if (personaCfg.includeStep3) base.push('industry');
      if (personaCfg.includeStep4) base.push('cogs');
      // Get custom steps assigned to this persona
      const custom = (window.listCustomSteps() || []).filter(s => 
        s && 
        s.enabled !== false && 
        (s.options || []).length > 0 &&
        (s.assignedPersonas || []).includes(answers.persona)
      );
      return base.concat(custom.map(s => s.id));
    } else {
      base.push('goals','industry','cogs');
      // If no persona selected yet, show custom steps assigned to all personas
      const custom = (window.listCustomSteps() || []).filter(s => 
        s && 
        s.enabled !== false && 
        (s.options || []).length > 0 &&
        (s.assignedPersonas || []).length > 0
      );
      return base.concat(custom.map(s => s.id));
    }
  }

  function updateProgress(){
    const total = steps.length;
    const current = Math.min(currentStepIndex + 1, total);
    const remaining = Math.max(total - current, 0);
    const pct = total === 0 ? 0 : Math.round((current / total) * 100);
    progressBar.style.width = pct + '%';
    progressLabel.textContent = `Step ${current} of ${total}`;
    progressRemaining.textContent = `${remaining} step${remaining === 1 ? '' : 's'} remaining`;
    backBtn.disabled = currentStepIndex === 0;
    const isLast = currentStepIndex === total - 1;
    nextBtn.textContent = isLast ? 'Finish' : 'Next';
  }

  function clearContainer(){ stepContainer.innerHTML = ''; nextBtn.disabled = true; }

  function createCard({ label, value, selected, multiple, icon, description, onToggle }){
    const card = document.createElement('div');
    card.className = 'card-option' + (selected ? ' selected' : '');
    card.setAttribute('role', multiple ? 'checkbox' : 'radio');
    card.setAttribute('aria-checked', selected ? 'true' : 'false');
    card.setAttribute('tabindex', '0');

    const check = document.createElement('div'); check.className = 'card-check'; check.textContent = '✓';
    const head = document.createElement('div'); head.className = 'card-head';
    const iconBox = document.createElement('div'); iconBox.className = 'card-icon'; iconBox.textContent = icon || '��';
    const title = document.createElement('div'); title.className = 'card-title'; title.textContent = label;
    head.appendChild(iconBox); head.appendChild(title);

    card.appendChild(check); card.appendChild(head);

    if (description) { const desc = document.createElement('div'); desc.className = 'card-desc'; desc.textContent = description; card.appendChild(desc); }

    function setSelected(next){
      if (next) card.classList.add('selected'); else card.classList.remove('selected');
      card.setAttribute('aria-checked', next ? 'true' : 'false');
      onToggle(next);
    }

    card.addEventListener('click', () => { if (multiple) setSelected(!card.classList.contains('selected')); else setSelected(true); });
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); } });

    return card;
  }

  function render(){
    const prevStepId = steps[currentStepIndex];
    steps = computeEffectiveSteps();
    if (currentStepIndex >= steps.length) currentStepIndex = Math.max(0, steps.length - 1);
    // If steps changed and current step id moved, try to keep same id when possible
    if (prevStepId && steps.includes(prevStepId)) currentStepIndex = steps.indexOf(prevStepId);

    updateProgress();
    const step = steps[currentStepIndex];
    if (!step) { renderComplete(); return; }
    if (step === 'persona') return renderPersona();
    if (step === 'goals') return renderGoals();
    if (step === 'industry') return renderIndustry();
    if (step === 'cogs') return renderCogs();
    // Look for custom step in global list
    const custom = (window.listCustomSteps() || []).find(s => s.id === step);
    if (custom) return renderCustom(custom);
  }

  function renderPersona(){
    clearContainer();
    const form = document.createElement('div'); form.className = 'form';
    const h2 = document.createElement('h2'); h2.textContent = 'How would you describe yourself?'; form.appendChild(h2);
    const grid = document.createElement('div'); grid.className = 'cards';
    for (const value of window.DEFAULT_PERSONAS) {
      const selected = answers.persona === value;
      const card = createCard({
        label: value, value, selected, multiple: false, icon: personaIcon[value],
        onToggle: (isSelected) => {
          if (!isSelected) return;
          answers.persona = value;
          answers.goals = [];
          answers.industry = null;
          nextBtn.disabled = false;
          render();
        }
      });
      grid.appendChild(card);
    }
    form.appendChild(grid);
    stepContainer.appendChild(form);
    nextBtn.disabled = !answers.persona;
  }

  function renderGoals(){
    clearContainer();
    const personaCfg = window.getPersonaConfig(answers.persona);
    const allowed = personaCfg.goals && personaCfg.goals.length ? personaCfg.goals : window.DEFAULT_GOALS;

    const form = document.createElement('div'); form.className = 'form';
    const h2 = document.createElement('h2'); h2.textContent = 'What are you looking to achieve?';
    const help = document.createElement('div'); help.className = 'muted'; help.textContent = 'Select all that apply.';
    form.appendChild(h2); form.appendChild(help);

    const grid = document.createElement('div'); grid.className = 'cards';

    function updateNext(){ nextBtn.disabled = answers.goals.length === 0; }

    for (const value of allowed) {
      const selected = answers.goals.includes(value);
      const card = createCard({
        label: value, value, selected, multiple: true, icon: goalIcon[value] || '🎯',
        onToggle: (isSelected) => {
          const arr = Array.isArray(answers.goals) ? answers.goals : [];
          if (isSelected) { if (!arr.includes(value)) arr.push(value); }
          else { answers.goals = arr.filter(v => v !== value); }
          answers.goals = arr;
          updateNext();
        }
      });
      grid.appendChild(card);
    }
    form.appendChild(grid);
    stepContainer.appendChild(form);
    nextBtn.disabled = answers.goals.length === 0;
  }

  function renderIndustry(){
    clearContainer();
    const personaCfg = window.getPersonaConfig(answers.persona);
    const allowed = personaCfg.industries && personaCfg.industries.length ? personaCfg.industries : window.DEFAULT_INDUSTRIES;

    const form = document.createElement('div'); form.className = 'form';
    const h2 = document.createElement('h2'); h2.textContent = 'What is your industry?';
    form.appendChild(h2);

    const grid = document.createElement('div'); grid.className = 'cards';

    for (const value of allowed) {
      const selected = answers.industry === value;
      const card = createCard({
        label: value, value, selected, multiple: false, icon: industryIcon[value] || '🏷️',
        onToggle: (isSelected) => {
          if (!isSelected) return;
          answers.industry = value;
          nextBtn.disabled = false;
          render();
        }
      });
      grid.appendChild(card);
    }
    form.appendChild(grid);
    stepContainer.appendChild(form);
    nextBtn.disabled = !answers.industry;
  }

  function renderCogs(){
    clearContainer();
    const personaCfg = window.getPersonaConfig(answers.persona);
    const cogsOptions = personaCfg.cogsOptions || ['<$10M', '$10M-$20M', '$20M-$50M', '$50M+'];

    const form = document.createElement('div'); form.className = 'form';
    const h2 = document.createElement('h2'); h2.textContent = 'What is your annual COGS?';
    form.appendChild(h2);

    const grid = document.createElement('div'); grid.className = 'cards';

    for (const value of cogsOptions) {
      const selected = answers.cogs === value;
      const card = createCard({
        label: value, value, selected, multiple: false, icon: cogsIcon[value] || '💰',
        onToggle: (isSelected) => {
          if (!isSelected) return;
          answers.cogs = value;
          nextBtn.disabled = false;
          render();
        }
      });
      grid.appendChild(card);
    }
    form.appendChild(grid);
    stepContainer.appendChild(form);
    nextBtn.disabled = !answers.cogs;
  }

  function renderCustom(stepDef){
    clearContainer();
    const form = document.createElement('div'); form.className = 'form';
    const h2 = document.createElement('h2'); h2.textContent = stepDef.title || 'Additional question';
    form.appendChild(h2);

    const grid = document.createElement('div'); grid.className = 'cards';
    const isMulti = stepDef.type === 'multi';
    const key = 'cs_' + stepDef.id;
    if (!(key in answers)) answers[key] = isMulti ? [] : null;

    function setNextDisabled(){
      const val = answers[key];
      nextBtn.disabled = isMulti ? (Array.isArray(val) ? val.length === 0 : true) : (val == null);
    }

    function isSelected(val){
      return isMulti ? (Array.isArray(answers[key]) && answers[key].includes(val)) : answers[key] === val;
    }

    for (const value of stepDef.options) {
      const card = createCard({
        label: value, value, selected: isSelected(value), multiple: isMulti, icon: '🔹',
        onToggle: (sel) => {
          if (isMulti) {
            const arr = Array.isArray(answers[key]) ? answers[key] : [];
            if (sel) { if (!arr.includes(value)) arr.push(value); }
            else { answers[key] = arr.filter(v => v !== value); }
            answers[key] = arr;
          } else {
            if (sel) answers[key] = value;
          }
          setNextDisabled();
          if (!isMulti && sel) render();
        }
      });
      grid.appendChild(card);
    }

    form.appendChild(grid);
    stepContainer.appendChild(form);
    setNextDisabled();
  }

  function renderComplete(){
    stepContainer.innerHTML = '';
    const card = document.createElement('div'); card.className = 'form';
    const h2 = document.createElement('h2'); h2.textContent = 'You\'re all set!';
    const p = document.createElement('p'); p.className = 'muted'; p.textContent = 'Thanks for sharing. We\'ll tailor the experience based on your answers.';
    
    // Add Working Capital tool introduction
    const workingCapitalSection = document.createElement('div');
    workingCapitalSection.className = 'working-capital-intro';
    workingCapitalSection.style.cssText = `
      margin-top: 2rem;
      padding: 1.5rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 12px;
      color: white;
      text-align: center;
    `;
    
    const wcTitle = document.createElement('h3');
    wcTitle.textContent = '📊 Analyze Your Working Capital';
    wcTitle.style.cssText = 'margin: 0 0 1rem 0; font-size: 1.2rem;';
    
    const wcDescription = document.createElement('p');
    wcDescription.textContent = 'Get detailed insights into your cash conversion cycle and working capital efficiency with our advanced financial analysis tool.';
    wcDescription.style.cssText = 'margin: 0 0 1.5rem 0; opacity: 0.9;';
    
    const wcButton = document.createElement('a');
    wcButton.href = 'working-capital.html';
    wcButton.className = 'button button-primary';
    wcButton.textContent = 'Launch Working Capital Tool';
    wcButton.style.cssText = `
      display: inline-block;
      background: rgba(255, 255, 255, 0.2);
      color: white;
      border: 2px solid rgba(255, 255, 255, 0.3);
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      text-decoration: none;
      font-weight: 600;
      transition: all 0.3s ease;
    `;
    
    wcButton.addEventListener('mouseenter', () => {
      wcButton.style.background = 'rgba(255, 255, 255, 0.3)';
      wcButton.style.borderColor = 'rgba(255, 255, 255, 0.5)';
    });
    
    wcButton.addEventListener('mouseleave', () => {
      wcButton.style.background = 'rgba(255, 255, 255, 0.2)';
      wcButton.style.borderColor = 'rgba(255, 255, 255, 0.3)';
    });
    
    workingCapitalSection.appendChild(wcTitle);
    workingCapitalSection.appendChild(wcDescription);
    workingCapitalSection.appendChild(wcButton);
    
    const pre = document.createElement('pre'); pre.className = 'code-block'; pre.textContent = JSON.stringify(answers, null, 2);
    card.appendChild(h2); card.appendChild(p); card.appendChild(workingCapitalSection); card.appendChild(pre);
    stepContainer.appendChild(card);
    backBtn.disabled = true; nextBtn.disabled = true;
    progressBar.style.width = '100%';
    const total = steps.length; progressLabel.textContent = `Completed (${total} steps)`; progressRemaining.textContent = `0 steps remaining`;
  }

  backBtn.addEventListener('click', () => { if (currentStepIndex > 0) { currentStepIndex -= 1; render(); } });
  nextBtn.addEventListener('click', () => {
    const total = steps.length;
    const isLast = currentStepIndex >= total - 1;
    if (isLast) { renderComplete(); return; }
    currentStepIndex += 1; render();
  });

  render();
});
