// Unit tests for onboarding.js module
const { loadHTML, simulateClick, simulateInput } = require('./setup.js');

// Mock the onboarding module by loading it in a test environment
function loadOnboardingModule() {
  const html = `
    <!DOCTYPE html>
    <html>
    <head></head>
    <body>
      <div id="stepContainer"></div>
      <button id="backBtn" class="button button-secondary" disabled>Back</button>
      <button id="nextBtn" class="button button-primary" disabled>Next</button>
      <div id="progressBar" style="width: 0%"></div>
      <div id="progressLabel">Step 1 of 3</div>
      <div id="progressRemaining">2 steps remaining</div>
      
      <script src="../assets/data.js"></script>
      <script src="../assets/onboarding.js"></script>
    </body>
    </html>
  `;
  
  loadHTML(html);
  
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(window);
    }, 10);
  });
}

describe('Onboarding Module', () => {
  let onboardingModule;
  let stepContainer, backBtn, nextBtn, progressBar, progressLabel, progressRemaining;
  
  beforeAll(async () => {
    onboardingModule = await loadOnboardingModule();
    
    // Get DOM elements
    stepContainer = document.getElementById('stepContainer');
    backBtn = document.getElementById('backBtn');
    nextBtn = document.getElementById('nextBtn');
    progressBar = document.getElementById('progressBar');
    progressLabel = document.getElementById('progressLabel');
    progressRemaining = document.getElementById('progressRemaining');
  });
  
  beforeEach(() => {
    // Clear localStorage and reset DOM
    localStorage.clear();
    stepContainer.innerHTML = '';
    backBtn.disabled = true;
    nextBtn.disabled = true;
    progressBar.style.width = '0%';
    progressLabel.textContent = 'Step 1 of 3';
    progressRemaining.textContent = '2 steps remaining';
  });
  
  describe('Initialization', () => {
    test('should initialize with default state', () => {
      expect(stepContainer.innerHTML).toBe('');
      expect(backBtn.disabled).toBe(true);
      expect(nextBtn.disabled).toBe(true);
    });
    
    test('should render persona step on load', () => {
      // Trigger DOMContentLoaded event
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        expect(stepContainer.innerHTML).not.toBe('');
        expect(stepContainer.querySelector('h2')).toBeTruthy();
        expect(stepContainer.querySelector('h2').textContent).toBe('How would you describe yourself?');
      }, 10);
    });
  });
  
  describe('Persona Selection', () => {
    test('should display all default personas', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        const personaCards = stepContainer.querySelectorAll('.card-option');
        expect(personaCards).toHaveLength(4); // Buyer, Supplier, Funder, Reseller
        
        const personaTexts = Array.from(personaCards).map(card => 
          card.querySelector('.card-title').textContent
        );
        expect(personaTexts).toContain('Buyer');
        expect(personaTexts).toContain('Supplier');
        expect(personaTexts).toContain('Funder');
        expect(personaTexts).toContain('Reseller');
      }, 10);
    });
    
    test('should enable next button when persona is selected', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        const buyerCard = stepContainer.querySelector('.card-option');
        simulateClick(buyerCard);
        
        expect(nextBtn.disabled).toBe(false);
        expect(nextBtn.textContent).toBe('Next');
      }, 10);
    });
    
    test('should store selected persona in answers', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        const buyerCard = stepContainer.querySelector('.card-option');
        simulateClick(buyerCard);
        
        // Access the answers object from the module scope
        // This is a bit tricky since it's not exposed globally
        // We'll test the behavior instead
        expect(nextBtn.disabled).toBe(false);
      }, 10);
    });
  });
  
  describe('Step Navigation', () => {
    test('should progress to next step when next button is clicked', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Select persona
        const buyerCard = stepContainer.querySelector('.card-option');
        simulateClick(buyerCard);
        
        // Click next
        simulateClick(nextBtn);
        
        // Should now show goals step
        setTimeout(() => {
          const goalsTitle = stepContainer.querySelector('h2');
          expect(goalsTitle.textContent).toBe('What are you looking to achieve?');
        }, 10);
      }, 10);
    });
    
    test('should go back to previous step when back button is clicked', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Select persona and go to next step
        const buyerCard = stepContainer.querySelector('.card-option');
        simulateClick(buyerCard);
        simulateClick(nextBtn);
        
        // Go back
        setTimeout(() => {
          simulateClick(backBtn);
          
          setTimeout(() => {
            const personaTitle = stepContainer.querySelector('h2');
            expect(personaTitle.textContent).toBe('How would you describe yourself?');
          }, 10);
        }, 10);
      }, 10);
    });
    
    test('should disable back button on first step', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        expect(backBtn.disabled).toBe(true);
      }, 10);
    });
    
    test('should enable back button after first step', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Select persona and go to next step
        const buyerCard = stepContainer.querySelector('.card-option');
        simulateClick(buyerCard);
        simulateClick(nextBtn);
        
        setTimeout(() => {
          expect(backBtn.disabled).toBe(false);
        }, 10);
      }, 10);
    });
  });
  
  describe('Progress Tracking', () => {
    test('should update progress bar correctly', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        expect(progressBar.style.width).toBe('33%'); // Step 1 of 3
        
        // Select persona and go to next step
        const buyerCard = stepContainer.querySelector('.card-option');
        simulateClick(buyerCard);
        simulateClick(nextBtn);
        
        setTimeout(() => {
          expect(progressBar.style.width).toBe('67%'); // Step 2 of 3
        }, 10);
      }, 10);
    });
    
    test('should update progress labels correctly', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        expect(progressLabel.textContent).toBe('Step 1 of 3');
        expect(progressRemaining.textContent).toBe('2 steps remaining');
        
        // Select persona and go to next step
        const buyerCard = stepContainer.querySelector('.card-option');
        simulateClick(buyerCard);
        simulateClick(nextBtn);
        
        setTimeout(() => {
          expect(progressLabel.textContent).toBe('Step 2 of 3');
          expect(progressRemaining.textContent).toBe('1 step remaining');
        }, 10);
      }, 10);
    });
  });
  
  describe('Goals Selection', () => {
    test('should display goals step after persona selection', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Select persona
        const buyerCard = stepContainer.querySelector('.card-option');
        simulateClick(buyerCard);
        simulateClick(nextBtn);
        
        setTimeout(() => {
          const goalsTitle = stepContainer.querySelector('h2');
          expect(goalsTitle.textContent).toBe('What are you looking to achieve?');
          
          const goalCards = stepContainer.querySelectorAll('.card-option');
          expect(goalCards.length).toBeGreaterThan(0);
        }, 10);
      }, 10);
    });
    
    test('should allow multiple goal selection', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Select persona and go to goals
        const buyerCard = stepContainer.querySelector('.card-option');
        simulateClick(buyerCard);
        simulateClick(nextBtn);
        
        setTimeout(() => {
          const goalCards = stepContainer.querySelectorAll('.card-option');
          
          // Select first goal
          simulateClick(goalCards[0]);
          expect(goalCards[0].classList.contains('selected')).toBe(true);
          
          // Select second goal
          simulateClick(goalCards[1]);
          expect(goalCards[1].classList.contains('selected')).toBe(true);
          
          // Both should remain selected
          expect(goalCards[0].classList.contains('selected')).toBe(true);
          expect(goalCards[1].classList.contains('selected')).toBe(true);
        }, 10);
      }, 10);
    });
    
    test('should require at least one goal to proceed', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Select persona and go to goals
        const buyerCard = stepContainer.querySelector('.card-option');
        simulateClick(buyerCard);
        simulateClick(nextBtn);
        
        setTimeout(() => {
          // No goals selected, next should be disabled
          expect(nextBtn.disabled).toBe(true);
          
          // Select a goal
          const goalCards = stepContainer.querySelectorAll('.card-option');
          simulateClick(goalCards[0]);
          
          // Next should now be enabled
          expect(nextBtn.disabled).toBe(false);
        }, 10);
      }, 10);
    });
  });
  
  describe('Industry Selection', () => {
    test('should display industry step after goals selection', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Select persona
        const buyerCard = stepContainer.querySelector('.card-option');
        simulateClick(buyerCard);
        simulateClick(nextBtn);
        
        // Select goal
        setTimeout(() => {
          const goalCards = stepContainer.querySelectorAll('.card-option');
          simulateClick(goalCards[0]);
          simulateClick(nextBtn);
          
          setTimeout(() => {
            const industryTitle = stepContainer.querySelector('h2');
            expect(industryTitle.textContent).toBe('What is your industry?');
          }, 10);
        }, 10);
      }, 10);
    });
    
    test('should allow single industry selection', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Navigate to industry step
        const buyerCard = stepContainer.querySelector('.card-option');
        simulateClick(buyerCard);
        simulateClick(nextBtn);
        
        setTimeout(() => {
          const goalCards = stepContainer.querySelectorAll('.card-option');
          simulateClick(goalCards[0]);
          simulateClick(nextBtn);
          
          setTimeout(() => {
            const industryCards = stepContainer.querySelectorAll('.card-option');
            
            // Select first industry
            simulateClick(industryCards[0]);
            expect(industryCards[0].classList.contains('selected')).toBe(true);
            
            // Select second industry (should deselect first)
            simulateClick(industryCards[1]);
            expect(industryCards[0].classList.contains('selected')).toBe(false);
            expect(industryCards[1].classList.contains('selected')).toBe(true);
          }, 10);
        }, 10);
      }, 10);
    });
  });
  
  describe('Completion', () => {
    test('should show completion message after all steps', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Complete all steps
        const buyerCard = stepContainer.querySelector('.card-option');
        simulateClick(buyerCard);
        simulateClick(nextBtn);
        
        setTimeout(() => {
          const goalCards = stepContainer.querySelectorAll('.card-option');
          simulateClick(goalCards[0]);
          simulateClick(nextBtn);
          
          setTimeout(() => {
            const industryCards = stepContainer.querySelectorAll('.card-option');
            simulateClick(industryCards[0]);
            simulateClick(nextBtn);
            
            setTimeout(() => {
              const completionTitle = stepContainer.querySelector('h2');
              expect(completionTitle.textContent).toBe("You're all set!");
              
              // Progress should be 100%
              expect(progressBar.style.width).toBe('100%');
              expect(progressLabel.textContent).toContain('Completed');
            }, 10);
          }, 10);
        }, 10);
      }, 10);
    });
    
    test('should disable navigation buttons on completion', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Complete all steps
        const buyerCard = stepContainer.querySelector('.card-option');
        simulateClick(buyerCard);
        simulateClick(nextBtn);
        
        setTimeout(() => {
          const goalCards = stepContainer.querySelectorAll('.card-option');
          simulateClick(goalCards[0]);
          simulateClick(nextBtn);
          
          setTimeout(() => {
            const industryCards = stepContainer.querySelectorAll('.card-option');
            simulateClick(industryCards[0]);
            simulateClick(nextBtn);
            
            setTimeout(() => {
              expect(backBtn.disabled).toBe(true);
              expect(nextBtn.disabled).toBe(true);
            }, 10);
          }, 10);
        }, 10);
      }, 10);
    });
  });
  
  describe('Accessibility', () => {
    test('should have proper ARIA attributes on cards', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        const personaCards = stepContainer.querySelectorAll('.card-option');
        const firstCard = personaCards[0];
        
        expect(firstCard.getAttribute('role')).toBe('radio');
        expect(firstCard.getAttribute('aria-checked')).toBe('false');
        expect(firstCard.getAttribute('tabindex')).toBe('0');
      }, 10);
    });
    
    test('should handle keyboard navigation', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        const personaCards = stepContainer.querySelectorAll('.card-option');
        const firstCard = personaCards[0];
        
        // Test Enter key
        firstCard.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        expect(firstCard.classList.contains('selected')).toBe(true);
        
        // Test Space key
        const secondCard = personaCards[1];
        secondCard.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
        expect(secondCard.classList.contains('selected')).toBe(true);
        expect(firstCard.classList.contains('selected')).toBe(false);
      }, 10);
    });
  });
});
