document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. STICKY HEADER SCROLL LOGIC
  // ==========================================
  const header = document.getElementById('header');
  
  function handleScroll() {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
  
  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Run once in case page loads scrolled down


  // ==========================================
  // 2. MOBILE NAVIGATION DRAWER
  // ==========================================
  const navToggle = document.getElementById('nav-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    mobileNav.classList.toggle('active');
  });

  // Close drawer when link clicked
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      mobileNav.classList.remove('active');
    });
  });


  // ==========================================
  // 3. SCROLL REVEAL (INTERSECTION OBSERVER)
  // ==========================================
  const revealElements = document.querySelectorAll('.reveal');
  
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-active');
        // Stop observing once animated in
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(element => {
    revealObserver.observe(element);
  });


  // ==========================================
  // 4. INTERACTIVE WASTE CALCULATOR / SIMULATOR
  // ==========================================
  const calcPills = document.querySelectorAll('.calc-pill');
  const volumeSlider = document.getElementById('calc-volume-slider');
  const volumeValueText = document.getElementById('calc-volume-value');
  const districtSelect = document.getElementById('calc-district');
  
  const fitPercent = document.getElementById('calc-fit-percent');
  const statusBadge = document.getElementById('calc-status-badge');
  const adviceText = document.getElementById('calc-advice-text');
  const calcActionBtn = document.getElementById('calc-action-btn');

  let selectedWasteType = 'organic'; // Default

  // Waste Profiles Mapping
  const wasteProfiles = {
    organic: {
      label: 'Organic/Food waste',
      fit: 95,
      badge: 'Direct Access Available',
      advice: 'Your organic and food waste outputs are fully treatable under code 38210. Direct daily/weekly truck collection logistics can be deployed immediately in Patna/Bihar.',
      isHazardous: false
    },
    packaging: {
      label: 'Packaging paper/cartons',
      fit: 98,
      badge: 'Direct Access Available',
      advice: 'Bulk paper, cartons, cardboard, and clean wood pallets are highly suitable. We prioritize recycling and sorting segregation paths. Direct service access is active.',
      isHazardous: false
    },
    'dry-mix': {
      label: 'Dry mixed inert garbage',
      fit: 90,
      badge: 'Direct Access Available',
      advice: 'Dry mixed inert garbage is fully cleared under our non-hazardous waste guidelines. Sorting is performed at our facility. Reliable routine schedules available.',
      isHazardous: false
    },
    construction: {
      label: 'Construction debris',
      fit: 85,
      badge: 'Assessed Access Only',
      advice: 'Debris, bricks, sand, and rubble require custom container routing. We arrange site assessment maps and transport debris to legal landfill sites in Bihar.',
      isHazardous: false
    },
    hazardous: {
      label: 'Other non-hazardous profile',
      fit: 0,
      badge: 'Not Accepted',
      advice: 'Attention: EARTHIVA specializes exclusively in non-hazardous waste (Activity Code 38210). We cannot handle chemical, bio-medical, or toxic categories. Please consult state pollution boards.',
      isHazardous: true
    }
  };

  // Switch Active Pill
  calcPills.forEach(pill => {
    pill.addEventListener('click', () => {
      calcPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      selectedWasteType = pill.getAttribute('data-value');
      calculateSuitability();
    });
  });

  // Slider Input Event
  volumeSlider.addEventListener('input', (e) => {
    volumeValueText.textContent = `${e.target.value} Tons`;
    calculateSuitability();
  });

  // District Select Event
  districtSelect.addEventListener('change', calculateSuitability);

  // Core Calculator function
  function calculateSuitability() {
    const profile = wasteProfiles[selectedWasteType];
    const volume = parseInt(volumeSlider.value);
    const district = districtSelect.value;
    
    let fitScore = profile.fit;
    let badge = profile.badge;
    let advice = profile.advice;

    if (profile.isHazardous) {
      fitPercent.textContent = '0% Fit';
      statusBadge.textContent = 'Not Eligible';
      statusBadge.style.backgroundColor = '#ef4444';
      adviceText.textContent = 'Attention: We handle only non-hazardous waste (Activity 38210). Your selected chemical/hazard profile must go to state-certified hazardous treatment facilities.';
      calcActionBtn.disabled = true;
      calcActionBtn.style.opacity = '0.5';
      calcActionBtn.style.cursor = 'not-allowed';
      return;
    }

    // Adjust based on volume scale
    if (volume > 45) {
      fitScore = Math.max(fitScore - 5, 80);
      badge = 'Requires Custom Logistics';
    }

    // Adjust based on region
    if (district === 'other') {
      fitScore = Math.max(fitScore - 15, 70);
      badge = 'Regional Review Needed';
      advice = `Your facility is located in our outer operational circle. While waste classification matches activity code 38210, scheduling is subject to distance. Let's arrange a call.`;
    }

    // Render results
    fitPercent.textContent = `${fitScore}% Fit`;
    statusBadge.textContent = badge;
    adviceText.textContent = advice;
    
    // Reset button state
    calcActionBtn.disabled = false;
    calcActionBtn.style.opacity = '1';
    calcActionBtn.style.cursor = 'pointer';
  }

  // Pre-fill contact form from calculator
  calcActionBtn.addEventListener('click', () => {
    const profile = wasteProfiles[selectedWasteType];
    const volume = volumeSlider.value;
    const district = districtSelect.options[districtSelect.selectedIndex].text;

    // Scroll to contact form
    const contactSection = document.getElementById('contact');
    contactSection.scrollIntoView({ behavior: 'smooth' });

    // Pre-fill elements
    const wasteSelect = document.getElementById('contact-waste-type');
    const volumeSelect = document.getElementById('contact-volume');
    const locationInput = document.getElementById('contact-location');
    const messageArea = document.getElementById('contact-message');

    // Match select option values
    wasteSelect.value = profile.label;
    
    if (volume < 5) {
      volumeSelect.value = 'Under 5 Metric Tons';
    } else if (volume <= 15) {
      volumeSelect.value = '5 - 15 Metric Tons';
    } else if (volume <= 40) {
      volumeSelect.value = '15 - 40 Metric Tons';
    } else {
      volumeSelect.value = '40+ Metric Tons';
    }

    locationInput.value = district.split('(')[0].trim();
    messageArea.value = `[Calculator Assessment Result]\n- Material: ${profile.label}\n- Target Volume: ${volume} Metric Tons/Month\n- Location: ${district}\n\nPlease verify operations fit and send our custom corporate plan.`;
    
    // Focus first field
    setTimeout(() => {
      document.getElementById('contact-name').focus();
    }, 800);
  });

  // Run initial calculator render
  calculateSuitability();


  // ==========================================
  // 5. CONTACT FORM & LEAD VALIDATION
  // ==========================================
  const inquiryForm = document.getElementById('inquiry-form');
  const inquiryModal = document.getElementById('inquiry-modal');
  const inquiryModalClose = document.getElementById('inquiry-modal-close');

  inquiryForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Capture values
    const name = document.getElementById('contact-name').value.trim();
    const org = document.getElementById('contact-org').value.trim();
    const phone = document.getElementById('contact-phone').value.trim();
    const location = document.getElementById('contact-location').value.trim();
    const wasteType = document.getElementById('contact-waste-type').value;
    const volume = document.getElementById('contact-volume').value;
    const message = document.getElementById('contact-message').value.trim();

    // Basic Mobile validation (10 digits minimum)
    const phoneCleaned = phone.replace(/[^0-9]/g, '');
    if (phoneCleaned.length < 10) {
      alert('Please enter a valid 10-digit mobile helpline number.');
      document.getElementById('contact-phone').focus();
      return;
    }

    // Build lead object
    const lead = {
      name,
      org,
      phone: phoneCleaned,
      location,
      wasteType,
      volume,
      message,
      timestamp: new Date().toISOString()
    };

    // Store in localStorage for verification
    let inquiries = JSON.parse(localStorage.getItem('earthiva_inquiries') || '[]');
    inquiries.push(lead);
    localStorage.setItem('earthiva_inquiries', JSON.stringify(inquiries));

    // Display confirmation modal
    inquiryModal.classList.add('active');

    // Reset Form
    inquiryForm.reset();
  });

  // Modal Close action
  inquiryModalClose.addEventListener('click', () => {
    inquiryModal.classList.remove('active');
  });


  // ==========================================
  // 6. GLOBAL UTILITY MODAL ACTIONS
  // ==========================================
  window.closeModal = function(modalId) {
    document.getElementById(modalId).classList.remove('active');
  };

  // Prefill service selector from Card triggers
  window.prefillService = function(serviceName) {
    const contactSection = document.getElementById('contact');
    contactSection.scrollIntoView({ behavior: 'smooth' });

    const wasteSelect = document.getElementById('contact-waste-type');
    const messageArea = document.getElementById('contact-message');

    // Match select dropdowns based on service card trigger
    if (serviceName.includes('Collection')) {
      wasteSelect.value = 'Dry mixed inert garbage';
    } else if (serviceName.includes('Treatment')) {
      wasteSelect.value = 'Organic/Food waste';
    } else if (serviceName.includes('Disposal')) {
      wasteSelect.value = 'Other non-hazardous profile';
    } else if (serviceName.includes('Segregation')) {
      wasteSelect.value = 'Packaging paper/cartons';
    } else if (serviceName.includes('Cleanup')) {
      wasteSelect.value = 'Construction debris';
    } else {
      wasteSelect.value = 'Other non-hazardous profile';
    }

    messageArea.value = `I am interested in exploring: "${serviceName}". Please schedule a brief call to align on operational requirements.`;

    setTimeout(() => {
      document.getElementById('contact-name').focus();
    }, 800);
  };

});
