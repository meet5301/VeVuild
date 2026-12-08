/* VeVuild Technologies — Shared Site Script
   Navigation drawer, active link state, scroll reveals, data-driven Careers/Insights,
   legal mobile TOC state, and accessible form validation + submission stub. */

(() => {
  const FORM_ENDPOINT = ""; // TODO: Set production form endpoint (e.g. Formspree or serverless API)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* 1. Active navigation link state */
  const rawFile = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const activeFile = rawFile === 'insight-article.html' ? 'insights.html' : rawFile;
  $$('.nav-links a, .mobile-drawer a').forEach((link) => {
    const href = (link.getAttribute('href') || '').split('#')[0].toLowerCase();
    if (!href) return;
    if (href === activeFile || (activeFile === '' && href === 'index.html')) {
      link.setAttribute('aria-current', 'page');
    }
  });

  /* 2. Mobile hamburger menu */
  const toggle = $('#menu-toggle');
  const drawer = $('#mobile-drawer');
  if (toggle && drawer) {
    const setOpen = (open) => {
      drawer.classList.toggle('open', open);
      drawer.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    };

    toggle.addEventListener('click', () => {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    drawer.addEventListener('click', (e) => {
      if (e.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1080 && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
      }
    });
  }

  /* 3. Legal TOC collapsible default on mobile */
  const legalToc = $('.legal-toc');
  if (legalToc && legalToc.tagName === 'DETAILS') {
    const syncToc = () => {
      legalToc.open = window.innerWidth > 1080;
    };
    syncToc();
  }

  /* 4. Data-driven Careers roles (update this array to add/edit roles) */
  const CAREER_ROLES = [
    {
      id: 'ai-ml-engineer',
      type: 'Full-Time',
      department: 'AI & Engineering',
      title: '[PLACEHOLDER: Full-Time Role — AI & Machine Learning Engineer]',
      location: '[PLACEHOLDER: Remote / Hybrid Location]',
      summary: 'Design, evaluate, and ship applied machine learning systems and production inference pipelines.',
      responsibilities: [
        'Build and evaluate LLM, retrieval, and predictive ML workflows for enterprise deployments.',
        'Collaborate with software architects to enforce latency, privacy, and reliability targets.',
        'Maintain automated evaluation harnesses and model monitoring.'
      ],
      requirements: [
        '[PLACEHOLDER: confirmed experience level & core Python / ML stack requirements]',
        'Strong foundation in software engineering, data pipelines, and API integration.',
        'Clear technical communication across engineering and stakeholder teams.'
      ]
    },
    {
      id: 'fullstack-software-engineer',
      type: 'Full-Time',
      department: 'Core Software',
      title: '[PLACEHOLDER: Full-Time Role — Full-Stack Software Engineer]',
      location: '[PLACEHOLDER: Remote / Hybrid Location]',
      summary: 'Architect scalable web platforms, backend services, and enterprise system integrations.',
      responsibilities: [
        'Deliver modular backend APIs, clean data models, and accessible user interfaces.',
        'Integrate third-party enterprise tools and cloud infrastructure cleanly.',
        'Contribute to code reviews, automated testing, and deployment reliability.'
      ],
      requirements: [
        '[PLACEHOLDER: confirmed experience level & primary backend/frontend stack]',
        'Experience designing relational databases, REST/GraphQL APIs, and cloud deployments.',
        'Commitment to maintainable, well-documented engineering.'
      ]
    },
    {
      id: 'automation-cloud-engineer',
      type: 'Full-Time',
      department: 'Automation & Cloud',
      title: '[PLACEHOLDER: Full-Time Role — AI Automation & Cloud Engineer]',
      location: '[PLACEHOLDER: Remote / Hybrid Location]',
      summary: 'Automate business operations and manage resilient cloud infrastructure for global clients.',
      responsibilities: [
        'Build deterministic workflow automations connecting enterprise systems and AI services.',
        'Provision reproducible cloud environments using infrastructure-as-code.',
        'Implement observability, alerting, and security best practices.'
      ],
      requirements: [
        '[PLACEHOLDER: confirmed cloud provider & automation tooling requirements]',
        'Strong grasp of networking, IAM, containers, and CI/CD pipelines.',
        'Analytical approach to debugging distributed systems.'
      ]
    },
    {
      id: 'software-engineering-intern',
      type: 'Internship',
      department: 'Engineering',
      title: '[PLACEHOLDER: Internship — Software & AI Engineering Intern]',
      location: '[PLACEHOLDER: Remote / Hybrid Location]',
      summary: 'Work alongside senior engineers on live software modules, automation prototypes, and testing.',
      responsibilities: [
        'Contribute to production web/mobile features, API connectors, and test suites.',
        'Assist with applied AI workflow experimentation and documentation.',
        'Participate in architecture reviews and weekly engineering sprints.'
      ],
      requirements: [
        '[PLACEHOLDER: confirmed internship duration, stipend, and eligibility criteria]',
        'Solid fundamentals in programming, web technologies, or machine learning.',
        'Curiosity, ownership, and willingness to learn production standards.'
      ]
    }
  ];

  const roleListEl = $('#role-list');
  const roleSelectEl = $('#career-role');
  if (roleListEl) {
    const renderRoles = (filter = 'All') => {
      const items = filter === 'All'
        ? CAREER_ROLES
        : CAREER_ROLES.filter((r) => r.type === filter);

      roleListEl.innerHTML = items.map((role) => `
        <article class="role-card" data-type="${role.type}">
          <div class="role-head">
            <div>
              <div class="role-meta">
                <span class="tag tag-hot">${role.type}</span>
                <span class="tag">${role.department}</span>
                <span class="tag">${role.location}</span>
              </div>
              <h3>${role.title}</h3>
            </div>
            <button type="button" class="btn apply-role-btn" data-role-title="${role.title}">Apply for Role</button>
          </div>
          <p class="role-desc">${role.summary}</p>
          <div class="role-cols">
            <div>
              <h4>Responsibilities</h4>
              <ul>${role.responsibilities.map((item) => `<li>${item}</li>`).join('')}</ul>
            </div>
            <div>
              <h4>Requirements</h4>
              <ul>${role.requirements.map((item) => `<li>${item}</li>`).join('')}</ul>
            </div>
          </div>
        </article>
      `).join('');
    };

    renderRoles('All');

    $$('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('.filter-btn').forEach((b) => b.setAttribute('aria-pressed', 'false'));
        btn.setAttribute('aria-pressed', 'true');
        renderRoles(btn.dataset.filter || 'All');
      });
    });

    roleListEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.apply-role-btn');
      if (!btn) return;
      const roleTitle = btn.dataset.roleTitle;
      if (roleSelectEl) {
        roleSelectEl.value = roleTitle;
        roleSelectEl.dispatchEvent(new Event('change'));
      }
      const applySec = $('#apply');
      if (applySec) {
        applySec.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        setTimeout(() => { $('#c-name')?.focus(); }, reducedMotion ? 0 : 350);
      }
    });
  }

  if (roleSelectEl) {
    const roleOptions = CAREER_ROLES.map((r) => `<option value="${r.title}">${r.title}</option>`).join('');
    roleSelectEl.innerHTML = `<option value="">Select a role</option>${roleOptions}<option value="General / Spontaneous Application">General / Spontaneous Application</option>`;
  }

  /* 5. Data-driven Insights / Blog articles (Founder-approved articles go here) */
  const INSIGHT_ARTICLES = [
    {
      id: 'draft-ai-automation-readiness',
      status: 'Draft',
      category: 'AI & Automation',
      date: '[PLACEHOLDER: Publish Date]',
      readTime: 'Draft Preview',
      title: '[Draft] Preparing Enterprise Workflows for Reliable AI Automation',
      summary: '[PLACEHOLDER: Draft summary — awaiting Founder-approved editorial copy on designing deterministic AI workflows.]',
      sections: [
        {
          heading: 'Draft Overview',
          paragraphs: [
            '[PLACEHOLDER: Draft article body to be supplied and approved by the Founder before publication. This template demonstrates how Founder-approved technology articles will render.]',
            'When automating operational processes, clear boundaries between deterministic rules, system integrations, and model-assisted decisions keep production workflows auditable.'
          ]
        },
        {
          heading: 'Key Architecture Considerations',
          paragraphs: [
            '[PLACEHOLDER: Expand with approved VeVuild engineering principles, architecture guidelines, and practical rollout lessons.]'
          ]
        }
      ]
    },
    {
      id: 'draft-custom-software-vs-off-the-shelf',
      status: 'Draft',
      category: 'Software Engineering',
      date: '[PLACEHOLDER: Publish Date]',
      readTime: 'Draft Preview',
      title: '[Draft] Custom Software vs. Off-the-Shelf Tools for Scaling Businesses',
      summary: '[PLACEHOLDER: Draft summary — awaiting Founder-approved article comparing bespoke engineering and standard SaaS tooling.]',
      sections: [
        {
          heading: 'Draft Overview',
          paragraphs: [
            '[PLACEHOLDER: Draft article body to be supplied and approved by the Founder before publication.]',
            'Growing organizations often outgrow patchwork integrations when core workflows differentiate how they serve customers.'
          ]
        },
        {
          heading: 'Integration Strategy',
          paragraphs: [
            '[PLACEHOLDER: Add Founder-approved guidance on API-first design and incremental modernization.]'
          ]
        }
      ]
    },
    {
      id: 'draft-vevuild-company-update',
      status: 'Draft',
      category: 'Company Updates',
      date: '[PLACEHOLDER: Publish Date]',
      readTime: 'Draft Preview',
      title: '[Draft] VeVuild Technologies: Building Intelligent Systems for What’s Next',
      summary: '[PLACEHOLDER: Draft summary — awaiting Founder-approved company announcement and engineering roadmap update.]',
      sections: [
        {
          heading: 'Draft Overview',
          paragraphs: [
            '[PLACEHOLDER: Draft company update to be supplied and approved by the Founder before publication.]',
            'VeVuild Technologies focuses on intelligent software, AI automation, and scalable cloud engineering for global businesses.'
          ]
        }
      ]
    }
  ];

  const articlesGrid = $('#articles-grid');
  if (articlesGrid) {
    articlesGrid.innerHTML = INSIGHT_ARTICLES.map((art) => `
      <a class="article-card" href="insight-article.html?id=${encodeURIComponent(art.id)}">
        <div>
          <div class="role-meta">
            <span class="tag tag-hot">${art.status}</span>
            <span class="tag">${art.category}</span>
          </div>
          <h2>${art.title}</h2>
          <p>${art.summary}</p>
        </div>
        <div>
          <p class="article-meta">${art.date} &middot; ${art.readTime}</p>
          <span class="card-arrow" style="margin-top: 10px;">Read article &rarr;</span>
        </div>
      </a>
    `).join('');
  }

  const articleDetail = $('#article-detail');
  if (articleDetail) {
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    const article = INSIGHT_ARTICLES.find((a) => a.id === id) || INSIGHT_ARTICLES[0];

    document.title = `${article.title} — VeVuild Technologies`;
    const titleEl = $('#article-title');
    const metaEl = $('#article-meta');
    const statusEl = $('#article-status');
    const catEl = $('#article-category');
    const leadEl = $('#article-summary');
    const bodyEl = $('#article-body');

    if (statusEl) statusEl.textContent = article.status;
    if (catEl) catEl.textContent = article.category;
    if (titleEl) titleEl.textContent = article.title;
    if (metaEl) metaEl.textContent = `${article.date} · ${article.readTime}`;
    if (leadEl) leadEl.textContent = article.summary;
    if (bodyEl) {
      bodyEl.innerHTML = article.sections.map((sec) => `
        <section>
          <h2>${sec.heading}</h2>
          ${sec.paragraphs.map((p) => `<p>${p}</p>`).join('')}
        </section>
      `).join('');
    }
  }

  /* 6. Accessible Form Validation & Submission Stub (Contact & Careers) */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  async function submitToEndpoint(payload) {
    // TODO: Connect FORM_ENDPOINT to Formspree, Web3Forms, or VeVuild serverless backend
    if (FORM_ENDPOINT) {
      const response = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('Submission failed');
      return response.json().catch(() => ({}));
    }
    return new Promise((resolve) => setTimeout(resolve, 650));
  }

  function wireForm(config) {
    const form = $(config.formSelector);
    if (!form) return;

    const sum = $(config.summarySelector, form);
    const btn = $(config.submitSelector, form);
    const btnLabel = $('span', btn);
    const done = $(config.doneSelector);
    const defaultBtnText = btnLabel ? btnLabel.textContent : 'Submit';

    const validateField = (field) => {
      const el = $(`#${field.id}`, form);
      const errEl = $(`#e-${field.id}`, form);
      if (!el) return '';
      const msg = field.check(el);
      if (errEl) errEl.textContent = msg;
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return msg;
    };

    config.fields.forEach((field) => {
      const el = $(`#${field.id}`, form);
      if (!el) return;
      const evt = el.type === 'checkbox' || el.tagName === 'SELECT' || el.type === 'file' ? 'change' : 'blur';
      el.addEventListener(evt, () => {
        if (el.type === 'checkbox' || el.value || el.getAttribute('aria-invalid') === 'true') {
          validateField(field);
        }
      });
    });

    if (sum) {
      sum.addEventListener('click', (e) => {
        const link = e.target.closest('a');
        if (!link) return;
        e.preventDefault();
        const target = $(link.getAttribute('href'), form);
        target?.focus();
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Honeypot check: ignore automated spam silently
      const hp = $('.hp-field', form);
      if (hp && hp.value.trim() !== '') return;

      const errors = [];
      config.fields.forEach((field) => {
        const msg = validateField(field);
        if (msg) errors.push([field.id, field.label]);
      });

      if (sum) {
        sum.hidden = errors.length === 0;
        sum.innerHTML = errors.length
          ? 'Please fix the following before sending: ' + errors.map(([id, label]) => `<a href="#${id}">${label}</a>`).join(', ') + '.'
          : '';
      }

      if (errors.length) {
        sum?.focus();
        return;
      }

      if (btn.getAttribute('aria-busy') === 'true') return;
      btn.setAttribute('aria-busy', 'true');
      if (btnLabel) btnLabel.textContent = config.loadingText;

      try {
        const payload = config.collect(form);
        await submitToEndpoint(payload);

        form.hidden = true;
        if (done) {
          done.hidden = false;
          done.innerHTML = config.successHtml(payload);
          done.focus({ preventScroll: true });
          const resetBtn = $('.done-reset', done);
          resetBtn?.addEventListener('click', () => {
            form.reset();
            config.fields.forEach((f) => {
              $(`#${f.id}`, form)?.removeAttribute('aria-invalid');
              const errEl = $(`#e-${f.id}`, form);
              if (errEl) errEl.textContent = '';
            });
            if (sum) sum.hidden = true;
            done.hidden = true;
            form.hidden = false;
            $(`#${config.fields[0].id}`, form)?.focus();
          });
        }
      } catch (err) {
        if (sum) {
          sum.hidden = false;
          sum.textContent = 'We could not send your submission right now. Please try again or email us directly.';
          sum.focus();
        }
      } finally {
        btn.removeAttribute('aria-busy');
        if (btnLabel) btnLabel.textContent = defaultBtnText;
      }
    });
  }

  /* Contact Us form */
  wireForm({
    formSelector: '#contact-form',
    summarySelector: '#sum',
    submitSelector: '#contact-send',
    doneSelector: '#contact-done',
    loadingText: 'Sending enquiry',
    fields: [
      { id: 'f-name', label: 'Name', check: (el) => el.value.trim().length > 1 ? '' : 'Please enter your name.' },
      { id: 'f-email', label: 'Work Email', check: (el) => EMAIL_RE.test(el.value.trim()) ? '' : 'Please enter a valid work email address.' },
      { id: 'f-company', label: 'Company', check: (el) => el.value.trim().length > 1 ? '' : 'Please enter your company or organization name.' },
      { id: 'f-type', label: 'Enquiry Type', check: (el) => el.value ? '' : 'Please choose an enquiry type.' },
      { id: 'f-msg', label: 'Message', check: (el) => el.value.trim().length > 9 ? '' : 'Please share a brief message (at least 10 characters).' },
      { id: 'f-consent', label: 'Privacy Policy consent', check: (el) => el.checked ? '' : 'Please agree to the Privacy Policy before submitting.' }
    ],
    collect: (form) => ({
      formType: 'contact',
      name: $('#f-name', form).value.trim(),
      email: $('#f-email', form).value.trim(),
      company: $('#f-company', form).value.trim(),
      enquiryType: $('#f-type', form).value,
      message: $('#f-msg', form).value.trim()
    }),
    successHtml: (data) => `
      <h3>Enquiry Received</h3>
      <p>Thank you, ${escapeHtml(data.name)} (${escapeHtml(data.company)}). Your ${escapeHtml(data.enquiryType.toLowerCase())} request has been logged in prototype mode.</p>
      <p class="placeholder-note" style="margin-bottom: 20px;">[PLACEHOLDER: Connect FORM_ENDPOINT in site.js to deliver submissions to the VeVuild team.]</p>
      <button type="button" class="btn done-reset">Send another enquiry</button>
    `
  });

  /* Careers application form */
  wireForm({
    formSelector: '#career-form',
    summarySelector: '#c-sum',
    submitSelector: '#c-send',
    doneSelector: '#c-done',
    loadingText: 'Submitting application',
    fields: [
      { id: 'c-name', label: 'Full Name', check: (el) => el.value.trim().length > 1 ? '' : 'Please enter your full name.' },
      { id: 'c-email', label: 'Email', check: (el) => EMAIL_RE.test(el.value.trim()) ? '' : 'Please enter a valid email address.' },
      { id: 'career-role', label: 'Role', check: (el) => el.value ? '' : 'Please select a role.' },
      { id: 'c-cv-link', label: 'CV link or file', check: (el) => {
        const hasLink = el.value.trim().length > 4;
        const fileEl = $('#c-cv-file');
        const hasFile = fileEl && fileEl.files && fileEl.files.length > 0;
        return (hasLink || hasFile) ? '' : 'Please provide a CV / portfolio link or attach a CV file.';
      }},
      { id: 'c-msg', label: 'Message', check: (el) => el.value.trim().length > 9 ? '' : 'Please add a short note about your background (at least 10 characters).' },
      { id: 'c-consent', label: 'Privacy Policy consent', check: (el) => el.checked ? '' : 'Please agree to the Privacy Policy before applying.' }
    ],
    collect: (form) => {
      const fileEl = $('#c-cv-file', form);
      const fileName = fileEl && fileEl.files && fileEl.files[0] ? fileEl.files[0].name : '';
      return {
        formType: 'careers',
        name: $('#c-name', form).value.trim(),
        email: $('#c-email', form).value.trim(),
        phone: $('#c-phone', form)?.value.trim() || '',
        role: $('#career-role', form).value,
        cvLink: $('#c-cv-link', form).value.trim(),
        cvFile: fileName,
        message: $('#c-msg', form).value.trim()
      };
    },
    successHtml: (data) => `
      <h3>Application Submitted</h3>
      <p>Thank you, ${escapeHtml(data.name)}. Your application for <strong>${escapeHtml(data.role)}</strong> has been recorded in prototype mode.</p>
      <p class="placeholder-note" style="margin-bottom: 20px;">[PLACEHOLDER: Connect FORM_ENDPOINT in site.js to route candidate applications and CV files to your recruiting inbox.]</p>
      <button type="button" class="btn done-reset">Submit another application</button>
    `
  });

  /* Careers CV file listener clears CV link error when a file is chosen */
  const cvFileEl = $('#c-cv-file');
  if (cvFileEl) {
    cvFileEl.addEventListener('change', () => {
      const linkEl = $('#c-cv-link');
      const errEl = $('#e-c-cv-link');
      if (cvFileEl.files && cvFileEl.files.length > 0) {
        if (errEl) errEl.textContent = '';
        if (linkEl) linkEl.setAttribute('aria-invalid', 'false');
      }
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* 7. Lightweight scroll reveals */
  const reveals = $$('.reveal');
  if (reveals.length) {
    if (reducedMotion || !('IntersectionObserver' in window)) {
      reveals.forEach((el) => el.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
      );
      reveals.forEach((el) => observer.observe(el));
    }
  }
})();
