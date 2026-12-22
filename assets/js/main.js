(() => {
  const WHATSAPP_NUMBER = '573124404725';

  /* ================= MENÚ HAMBURGUESA MÓVIL ================= */
  const navToggle = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');

  const setNavOpen = (open) => {
    if (!navToggle || !primaryNav) return;
    primaryNav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
  };

  navToggle?.addEventListener('click', () => {
    const isOpen = primaryNav?.classList.contains('is-open');
    setNavOpen(!isOpen);
  });

  primaryNav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setNavOpen(false));
  });

  /* ================= REFERENCIA CAMBIARIA Y PRECIOS DINÁMICOS ================= */
  const CURRENCY_META = {
    COP: { symbol: '$', code: 'COP', locale: 'es-CO' },
    USD: { symbol: 'US$', code: 'USD', locale: 'en-US' },
    EUR: { symbol: '€', code: 'EUR', locale: 'es-ES' }
  };

  const LEVEL_RANGES = {
    1: { label: 'Nivel 1 · Landing', minCop: 650000, maxCop: 1200000 },
    2: { label: 'Nivel 2 · Corporativa/Catálogo', minCop: 1300000, maxCop: 2200000 },
    3: { label: 'Nivel 3 · Tienda/Reservas', minCop: 2200000, maxCop: 3800000 }
  };

  let copPerUsd = 4200;
  let copPerEur = 4550;
  let currentCurrency = 'COP';
  let fxSource = 'respaldo local';
  let lastFxFetch = 0;

  const fxButtons = document.querySelectorAll('[data-currency]');
  const fxFooterNote = document.getElementById('fx-footer-note');
  const priceEls = document.querySelectorAll('[data-range-min]');

  const convertFromCop = (copAmount, currency) => {
    if (currency === 'USD') return copAmount / copPerUsd;
    if (currency === 'EUR') return copAmount / copPerEur;
    return copAmount;
  };

  const formatShortMoney = (copAmount, currency) => {
    const meta = CURRENCY_META[currency] || CURRENCY_META.COP;
    const val = convertFromCop(copAmount, currency);
    const formatted = new Intl.NumberFormat(meta.locale, {
      minimumFractionDigits: currency === 'COP' ? 0 : 2,
      maximumFractionDigits: currency === 'COP' ? 0 : 2
    }).format(val);
    return `${meta.symbol} ${formatted} ${meta.code}`;
  };

  const formatRange = (minCop, maxCop, currency) =>
    `${formatShortMoney(minCop, currency)} – ${formatShortMoney(maxCop, currency)}`;

  const renderCardPrices = () => {
    priceEls.forEach((el) => {
      const minCop = Number(el.dataset.rangeMin);
      const maxCop = Number(el.dataset.rangeMax);
      el.textContent = formatRange(minCop, maxCop, currentCurrency);
    });
  };

  const updateFooterFxNote = () => {
    fxButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.currency === currentCurrency));
    });

    if (!fxFooterNote) return;
    if (currentCurrency === 'COP') {
      fxFooterNote.hidden = true;
      fxFooterNote.textContent = '';
      return;
    }
    const hora = new Date().toLocaleTimeString('es-CO', { hour12: false });
    fxFooterNote.hidden = false;
    fxFooterNote.textContent = `Referencia orientativa (${fxSource}, ${hora}): 1 US$ USD ≈ $ ${Math.round(copPerUsd).toLocaleString('es-CO')} COP · 1 € EUR ≈ $ ${Math.round(copPerEur).toLocaleString('es-CO')} COP. Facturación base en $ COP.`;
  };

  const fetchRatesIfStale = async (force = false) => {
    const now = Date.now();
    if (!force && now - lastFxFetch < 60000) return;
    lastFxFetch = now;
    try {
      const res = await fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP');
      const data = await res.json();
      const usdToCop = Number(data?.rates?.COP);
      const usdToEur = Number(data?.rates?.EUR);
      if (usdToCop > 1000 && usdToEur > 0) {
        copPerUsd = usdToCop;
        copPerEur = usdToCop / usdToEur;
        fxSource = 'tasa en línea';
      }
    } catch {
      fxSource = 'respaldo local';
    }
    renderCardPrices();
    updateFooterFxNote();
  };

  const applyCurrency = async (currency, syncRates = true) => {
    currentCurrency = CURRENCY_META[currency] ? currency : 'COP';
    renderCardPrices();
    updateFooterFxNote();
    if (syncRates && currentCurrency !== 'COP') {
      await fetchRatesIfStale(false);
    }
  };

  fxButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyCurrency(btn.dataset.currency || 'COP', true));
  });

  renderCardPrices();

  /* ================= MODALES LEGALES AMPLIADOS ================= */
  const legalModal = document.getElementById('legal-modal');
  const legalTitle = document.getElementById('legal-title');
  const legalContent = document.getElementById('legal-content');
  const closeLegalBtn = document.getElementById('close-legal-modal');
  const legalOpeners = document.querySelectorAll('[data-open-legal]');

  const legalDocs = {
    privacidad: {
      title: 'Política Integral de Privacidad y Seguridad',
      html: `
        <div class="legal-callout"><strong>Marco de aplicación:</strong> Constitución Política de Colombia (Art. 15 y 20), Ley Estatutaria 1581 de 2012, Decreto 1377 de 2013 y Ley 1273 de 2009 (protección de la información y de los datos).</div>
        <h3>1. Finalidad y licitud del tratamiento</h3>
        <p>Pharus Nova Studio trata los datos suministrados en el brief interactivo (identificación o razón social, correo electrónico, ubicación comercial, nivel solicitado y objetivo) exclusivamente para evaluar viabilidad técnica, emitir cotizaciones y gestionar comunicaciones precontractuales o contractuales solicitadas por el titular.</p>
        <h3>2. Arquitectura de privacidad y minimización</h3>
        <p>El flujo de cotización opera bajo principios de minimización y privacidad desde el diseño: no se exige información financiera sensible (claves, OTP, tarjetas ni documentos privados) en el sitio. La venta, cesión, alquiler o explotación comercial de datos a terceros no autorizados queda expresamente prohibida.</p>
        <h3>3. Defensa contra actores malintencionados, fraude y abuso</h3>
        <p>El estudio se reserva el derecho de registrar metadatos técnicos mínimos de seguridad (cabeceras de solicitud, marcas de tiempo y trazas de canal) ante intentos de ingeniería social, suplantación de identidad, spam automatizado, scraping masivo, inyección, denegación de servicio o difamación, pudiendo bloquear accesos y poner evidencias a disposición de autoridades competentes.</p>
        <h3>4. Garantías y deberes del cliente</h3>
        <ul>
          <li>Garantizar que los textos, imágenes, bases de datos y credenciales compartidos cuentan con autorización legal del titular.</li>
          <li>No remitir malware, enlaces maliciosos, material ilícito ni información confidencial de terceros sin base legal.</li>
          <li>Mantener activos sus propios controles de acceso una vez entregadas las credenciales del proyecto.</li>
        </ul>
        <h3>5. Derechos ARCO y retención</h3>
        <p>El titular puede ejercer sus derechos de Conocer, Actualizar, Rectificar y Suprimir datos (salvo deber legal o probatorio vigente en disputas/fraude) por los canales oficiales del estudio, con trazabilidad verificable.</p>
      `
    },
    terminos: {
      title: 'Términos y Condiciones Generales de Contratación',
      html: `
        <div class="legal-callout"><strong>Protección bilateral:</strong> Cláusulas diseñadas para dar certeza jurídica al cliente (alcance, entregables, soporte y titularidad post-pago) y blindar al estudio frente a abusos, incumplimientos o manipulaciones.</div>
        <h3>1. Naturaleza de las tarifas y conversión multimoneda</h3>
        <p>La moneda funcional y de facturación base del estudio es el <strong>peso colombiano ($ COP)</strong>. Las conversiones a <strong>US$ USD</strong> y <strong>€ EUR</strong> solicitadas durante la cotización son meramente informativas y referenciales; cualquier liquidación internacional o pasarela externa queda sujeta a comisiones bancarias, impuestos aplicables y tasa efectiva del momento de pago.</p>
        <h3>2. Alcance, cronograma y control de cambios</h3>
        <p>Los rangos de Nivel 1, Nivel 2 y Nivel 3 delimitan funcionalidades base. Toda solicitud adicional, rediseño fuera de ronda, integración no prevista o demora en la entrega de insumos por parte del cliente suspende o reprograma los plazos sin responsabilidad para el estudio.</p>
        <h3>3. Propiedad intelectual y cláusula de pago</h3>
        <p>Hasta tanto no se acredite el pago íntegro pactado, Pharus Nova Studio conserva la titularidad y el derecho de retención o suspensión de despliegue sobre desarrollos, repositorios y activos entregados en prueba. Liquidado el proyecto, se transfieren los derechos de uso acordados en el alcance, manteniendo el estudio la reserva sobre librerías genéricas, metodologías internas y código base reutilizable.</p>
        <h3>4. Prohibición de chargebacks abusivos y mala fe</h3>
        <p>Queda prohibido utilizar reversiones de pago improcedentes, amenazas extorsivas o campañas de desprestigio para obtener entregables sin contraprestación. Ante disputas, primarán las actas, repositorios, commits y comunicaciones escritas como prueba técnica.</p>
        <h3>5. Limitación de responsabilidad y ley aplicable</h3>
        <p>El estudio no responde por caídas de terceros (hosting, DNS, registradores, APIs externas, pasarelas o cambios de políticas de plataformas) ni por fuerza mayor. Este acuerdo se rige por las leyes de la República de Colombia y se somete a la jurisdicción ordinaria competente.</p>
      `
    }
  };

  const modal = document.getElementById('contact-modal');
  const closeBtn = document.getElementById('close-contact-modal');
  const stream = document.getElementById('chat-stream');
  const composer = document.getElementById('chat-composer');
  const chipsBox = document.getElementById('chat-chips');
  const input = document.getElementById('chat-input');
  const openers = document.querySelectorAll('[data-open-contact]');

  let lastTrigger = null;

  const openLegal = (key, trigger) => {
    if (!legalModal || !legalDocs[key]) return;
    lastTrigger = trigger || null;
    legalTitle.textContent = legalDocs[key].title;
    legalContent.innerHTML = legalDocs[key].html;
    legalModal.hidden = false;
    legalModal.setAttribute('aria-hidden', 'false');
    closeLegalBtn?.focus();
  };

  const closeLegal = () => {
    if (!legalModal) return;
    legalModal.hidden = true;
    legalModal.setAttribute('aria-hidden', 'true');
    lastTrigger?.focus?.();
  };

  legalOpeners.forEach((btn) => {
    btn.addEventListener('click', () => openLegal(btn.dataset.openLegal, btn));
  });
  closeLegalBtn?.addEventListener('click', closeLegal);
  legalModal?.addEventListener('click', (e) => {
    if (e.target === legalModal) closeLegal();
  });

  if (!modal || !stream || !composer || !input) return;

  const detectSuggestedCurrency = () => {
    const lang = (navigator.language || '').toLowerCase();
    if (lang.includes('co')) return 'COP';
    if (lang.startsWith('en')) return 'USD';
    if (['es-es', 'de', 'fr', 'it', 'pt', 'nl'].some((prefix) => lang.startsWith(prefix))) return 'EUR';
    return 'COP';
  };

  const formatLevelLabel = (lvl, quoteCurrency) => {
    const r = LEVEL_RANGES[lvl] || LEVEL_RANGES[1];
    const copText = formatRange(r.minCop, r.maxCop, 'COP');
    if (quoteCurrency === 'COP') return `${r.label} (${copText})`;
    const eqText = formatRange(r.minCop, r.maxCop, quoteCurrency);
    return `${r.label} (${eqText} · Ref ${copText})`;
  };

  const steps = [
    {
      key: 'nombre',
      question: 'Hola, soy el asistente de Pharus Nova Studio. ¿Cómo te llamas o cuál es el nombre de tu negocio?',
      placeholder: 'Ej. Clínica Meta o Juan Pérez',
      chips: [],
      validate: (v) => v.trim().length >= 2 || 'Escribe al menos 2 caracteres para identificarte.'
    },
    {
      key: 'mercado',
      question: '¿Tu negocio opera en Colombia o necesitas referencia en otra divisa para cotizar?',
      placeholder: 'Ej. Colombia (COP), Exterior (USD) o Europa (EUR)',
      getChips: () => {
        const suggested = detectSuggestedCurrency();
        const base = [
          'Colombia · $ COP',
          'Exterior · US$ USD',
          'Europa · € EUR'
        ];
        return suggested === 'COP' ? base : [`Sugerida: ${suggested}`, ...base];
      },
      validate: (v) => v.trim().length >= 3 || 'Indica tu mercado o moneda de referencia.'
    },
    {
      key: 'nivel',
      question: '¿Qué nivel necesitas? (Cobro base en $ COP; si elegiste exterior, te muestro el equivalente estimado)',
      placeholder: 'Elige un nivel o escribe tu alcance...',
      getChips: () => {
        const quoteCurrency = answers.quoteCurrency || currentCurrency || 'COP';
        return [1, 2, 3].map((lvl) => formatLevelLabel(lvl, quoteCurrency));
      },
      validate: (v) => v.trim().length >= 3 || 'Selecciona o describe el nivel de proyecto.'
    },
    {
      key: 'correo',
      question: '¿A qué correo electrónico te enviamos la propuesta o resumen técnico?',
      placeholder: 'tu@correo.com',
      chips: [],
      validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'Ingresa un correo válido (ej. ventas@empresa.co).'
    },
    {
      key: 'objetivo',
      question: 'En una frase: ¿qué objetivo principal debe cumplir el sitio y para cuándo lo necesitas?',
      placeholder: 'Ej. Captar citas por WhatsApp en 3 semanas',
      chips: ['Captar leads rápido', 'Mostrar catálogo', 'Reservas / ventas online'],
      validate: (v) => v.trim().length >= 5 || 'Cuéntanos un poco más sobre el objetivo.'
    }
  ];

  let stepIndex = 0;
  let answers = {};
  let finished = false;

  const addBubble = (text, sender = 'bot', meta = '') => {
    const el = document.createElement('div');
    el.className = `bubble bubble--${sender}`;
    el.textContent = text;
    if (meta) {
      const m = document.createElement('span');
      m.className = 'bubble__meta';
      m.textContent = meta;
      el.appendChild(m);
    }
    stream.appendChild(el);
    stream.scrollTop = stream.scrollHeight;
  };

  const renderChips = (chips) => {
    chipsBox.innerHTML = '';
    chips.forEach((label) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chat-chip';
      btn.textContent = label;
      btn.addEventListener('click', () => handleAnswer(label));
      chipsBox.appendChild(btn);
    });
  };

  const askCurrentStep = () => {
    const step = steps[stepIndex];
    const chips = typeof step.getChips === 'function' ? step.getChips() : step.chips;
    input.placeholder = step.placeholder;
    renderChips(chips);
    addBubble(step.question, 'bot');
  };

  const resetFlow = (preselectedLevel = null) => {
    stream.innerHTML = '';
    chipsBox.innerHTML = '';
    answers = {};
    stepIndex = 0;
    finished = false;
    input.disabled = false;

    if (preselectedLevel && LEVEL_RANGES[preselectedLevel]) {
      answers.preselectedLevel = Number(preselectedLevel);
      addBubble(`Plan seleccionado: ${formatLevelLabel(answers.preselectedLevel, currentCurrency)}`, 'bot', 'Preselección');
    }

    askCurrentStep();
  };

  const inferQuoteCurrency = (raw) => {
    const upper = raw.toUpperCase();
    if (upper.includes('EUR') || upper.includes('EURO')) return 'EUR';
    if (upper.includes('USD') || upper.includes('DÓLAR') || upper.includes('DOLAR') || upper.includes('EXTERIOR')) return 'USD';
    return 'COP';
  };

  const buildBriefText = () => {
    const qc = answers.quoteCurrency || currentCurrency || 'COP';
    const meta = CURRENCY_META[qc] || CURRENCY_META.COP;
    const lines = [
      'Hola Pharus Nova Studio, quiero cotizar un proyecto:',
      `• Cliente/Marca: ${answers.nombre}`,
      `• Mercado/Divisa: ${answers.mercado} (${meta.symbol} ${meta.code})`,
      `• Nivel: ${answers.nivel}`,
      `• Correo: ${answers.correo}`,
      `• Objetivo: ${answers.objetivo}`
    ];
    if (qc !== 'COP') {
      lines.push(`• Referencia cambiaria usada: 1 US$ USD ≈ $ ${Math.round(copPerUsd).toLocaleString('es-CO')} COP · 1 € EUR ≈ $ ${Math.round(copPerEur).toLocaleString('es-CO')} COP (${fxSource})`);
    }
    return lines.join('\n');
  };

  const buildWhatsappUrl = () =>
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildBriefText())}`;

  const copyBriefToClipboard = async (btn) => {
    const text = buildBriefText();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      btn.textContent = 'Copiado ✓';
      setTimeout(() => {
        btn.textContent = 'Copiar brief';
      }, 1800);
    } catch {
      btn.textContent = 'No disponible';
    }
  };

  const renderSummary = () => {
    finished = true;
    input.disabled = true;
    chipsBox.innerHTML = '';

    const qc = answers.quoteCurrency || currentCurrency || 'COP';
    const meta = CURRENCY_META[qc] || CURRENCY_META.COP;
    const fxLine = qc !== 'COP'
      ? `Referencia: 1 US$ USD ≈ $ ${Math.round(copPerUsd).toLocaleString('es-CO')} COP · 1 € EUR ≈ $ ${Math.round(copPerEur).toLocaleString('es-CO')} COP<br />`
      : '';

    const wrap = document.createElement('div');
    wrap.className = 'bubble bubble--bot';
    wrap.innerHTML = `
      <strong>Brief listo para enviar</strong><br />
      Cliente: ${answers.nombre}<br />
      Mercado: ${answers.mercado} (${meta.symbol} ${meta.code})<br />
      Nivel: ${answers.nivel}<br />
      ${fxLine}
      Correo: ${answers.correo}<br />
      Objetivo: ${answers.objetivo}
      <div class="chat-actions-inline">
        <a class="btn-primary" href="${buildWhatsappUrl()}" target="_blank" rel="noopener noreferrer">Abrir en WhatsApp</a>
        <button type="button" class="btn-outline" id="copy-brief">Copiar brief</button>
        <button type="button" class="btn-ghost" id="restart-brief">Reiniciar</button>
      </div>
    `;
    stream.appendChild(wrap);
    stream.scrollTop = stream.scrollHeight;

    const copyBtn = document.getElementById('copy-brief');
    copyBtn?.addEventListener('click', () => copyBriefToClipboard(copyBtn));
    document.getElementById('restart-brief')?.addEventListener('click', () => resetFlow());
  };

  const handleAnswer = async (rawValue) => {
    if (finished) return;
    const step = steps[stepIndex];
    const check = step.validate(rawValue);
    if (check !== true) {
      addBubble(check, 'bot', 'Validación');
      return;
    }

    const clean = rawValue.trim();
    answers[step.key] = clean;

    if (step.key === 'mercado') {
      const qc = inferQuoteCurrency(clean);
      answers.quoteCurrency = qc;
      await applyCurrency(qc, true);
    }

    addBubble(clean, 'user');
    input.value = '';
    stepIndex += 1;

    if (step.key === 'mercado' && answers.preselectedLevel) {
      const qc = answers.quoteCurrency || currentCurrency || 'COP';
      const selectedLabel = formatLevelLabel(answers.preselectedLevel, qc);
      answers.nivel = selectedLabel;
      addBubble(selectedLabel, 'user', 'Plan elegido');
      stepIndex += 1;
    }

    if (stepIndex < steps.length) {
      askCurrentStep();
    } else {
      renderSummary();
    }
  };

  const openModal = (trigger) => {
    setNavOpen(false);
    lastTrigger = trigger || null;
    const preselected = trigger?.dataset?.planLevel ? Number(trigger.dataset.planLevel) : null;
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    if (preselected || stream.children.length === 0) {
      resetFlow(preselected);
    }
    setTimeout(() => input.focus(), 40);
  };

  const closeModal = () => {
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    lastTrigger?.focus?.();
  };

  openers.forEach((btn) => btn.addEventListener('click', () => openModal(btn)));
  closeBtn?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (legalModal && !legalModal.hidden) closeLegal();
      else if (!modal.hidden) closeModal();
      else if (primaryNav?.classList.contains('is-open')) setNavOpen(false);
    }
  });

  composer.addEventListener('submit', (e) => {
    e.preventDefault();
    handleAnswer(input.value);
  });

  // Refresco suave cada 60 s solo si el usuario está consultando divisa distinta a COP
  setInterval(() => {
    if (currentCurrency !== 'COP') fetchRatesIfStale(true);
  }, 60000);
})();