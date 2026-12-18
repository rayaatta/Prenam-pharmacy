"use strict";

/**
 * Prenam Pharmacy interactions.
 * WhatsApp number is intentionally blank until the pharmacy confirms its
 * official business number. Without it, WhatsApp opens with the message text
 * ready so the visitor can choose the contact.
 */
(() => {
  const CONFIG = {
    pharmacyName: "Prenam Pharmacy",
    whatsappNumber: "", // Add country code + number, digits only, e.g. 2567XXXXXXXX.
    toastDuration: 2800,
  };

  const ARTICLES = {
    antibiotics: {
      title: "Why Completing Your Antibiotic Course Matters",
      paragraphs: [
        "Antibiotics are prescribed for particular infections and should be taken exactly as directed by the prescriber. The dose, intervals and number of days are part of the treatment plan.",
        "In Uganda, many people still buy antibiotics without a prescription or stop a course early. Every incomplete course gives resistant bacteria more room to grow, which makes these medicines work less well for everyone.",
        "Feeling better does not always mean you should change the plan yourself. Stopping early, extending treatment or saving leftover antibiotics can all lead to problems. Follow the instructions you were given, and check with your prescriber or pharmacist before making a change.",
        "If you develop a side effect, miss a dose or are unsure how to take the medicine, ask for advice. Seek urgent medical help for signs of a serious allergic reaction, such as difficulty breathing or swelling of the face or throat.",
      ],
      heading: "A safer way to use antibiotics",
      closing: "Never share antibiotics or use a medicine prescribed for someone else. The right treatment depends on the infection and the individual. If you are unsure, ask your community pharmacist."
    },
    skincare: {
      title: "Pregnancy-Safe Skincare Ingredients",
      paragraphs: [
        "Pregnancy can make skin feel different, and it is a good time to review the products in your routine. Keep the basics gentle: a mild cleanser, moisturiser and daily sun protection that suits your skin.",
        "Some active ingredients need extra care during pregnancy. Topical retinoids are generally avoided, and products with strong or multiple active ingredients are worth checking before use. Product names and concentrations matter, so do not rely on a front-label claim alone.",
        "Bring the ingredient list or a photo of the product to your pharmacist, midwife or antenatal clinician. They can help you check whether it is appropriate for your situation and suggest alternatives where needed."
      ],
      heading: "Check before you switch",
      closing: "Do not start or stop a prescribed skin treatment during pregnancy without speaking to the clinician who is caring for you."
    },
    timing: {
      title: "Taking Your Medication at the Right Time",
      paragraphs: [
        "A medicine schedule can be easier to follow when it is connected to a steady daily routine. Use the instructions on the label as your guide: some medicines need to be taken with food, others on an empty stomach, and some at a specific time of day.",
        "A phone reminder, medicine chart or weekly organiser may help you remember doses. Keep medicines in their original packaging where possible, and follow the storage instructions on the label.",
        "Missed-dose advice is different for different medicines. Check the patient leaflet or ask your pharmacist what to do. Do not take an extra dose to make up for a missed one unless a healthcare professional specifically tells you to."
      ],
      heading: "Make the routine work for you",
      closing: "Tell your pharmacist about all the medicines, vitamins and supplements you take so they can help you check the schedule."
    }
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const dom = {
    nav: $("#site-nav"),
    menuToggle: $("#menu-toggle"),
    contactForm: $("#contact-form"),
    customerName: $("#customer-name"),
    service: $("#request-service"),
    details: $("#request-details"),
    deliveryLocation: $("#delivery-location"),
    toast: $("#site-toast"),
    dialog: $("#article-dialog"),
    articleTitle: $("#article-title"),
    articleContent: $("#article-content"),
    dialogClose: $("#dialog-close"),
    dialogDone: $("#dialog-done"),
  };

  let toastTimer;

  function notify(message) {
    dom.toast.textContent = message;
    dom.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      dom.toast.classList.remove("is-visible");
    }, CONFIG.toastDuration);
  }

  function scrollToSection(selector) {
    const target = $(selector);
    if (!target) return;
    target.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  function buildWhatsAppMessage(serviceOverride = "") {
    const service = serviceOverride || dom.service.value;
    const name = dom.customerName.value.trim();
    const details = dom.details.value.trim();
    const deliveryLocation = dom.deliveryLocation.value.trim();

    const lines = [
      `Hello ${CONFIG.pharmacyName},`,
      "",
      `I would like help with: ${service}.`,
    ];

    if (name) lines.push(`Name: ${name}`);
    if (details) lines.push(`Details: ${details}`);
    if (deliveryLocation) lines.push(`Delivery location: ${deliveryLocation}`);

    lines.push(
      "",
      "Please let me know the next step, medicine availability and any prescription requirements.",
      "Thank you."
    );

    return lines.join("\n");
  }

  function whatsappUrl(message) {
    const digits = CONFIG.whatsappNumber.replace(/\D/g, "");
    const base = digits ? `https://wa.me/${digits}` : "https://wa.me/";
    return `${base}?text=${encodeURIComponent(message)}`;
  }

  function openWhatsApp(serviceOverride = "") {
    const message = buildWhatsAppMessage(serviceOverride);
    const link = document.createElement("a");
    link.href = whatsappUrl(message);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.click();

    if (!CONFIG.whatsappNumber) {
      notify("Your message is ready. Choose Prenam Pharmacy in WhatsApp to continue.");
    } else {
      notify("Your message is ready in WhatsApp. Review it and press Send.");
    }
  }

  function setupContactForm() {
    dom.contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!dom.contactForm.reportValidity()) return;
      openWhatsApp();
    });

    $$("[data-service]").forEach((link) => {
      link.addEventListener("click", () => {
        const service = link.dataset.service;
        dom.service.value = service;
        scrollToSection("#contact");
        window.setTimeout(() => dom.customerName.focus({ preventScroll: true }), prefersReducedMotion ? 0 : 350);
      });
    });
  }

  /** Direct WhatsApp links: open a chat with a ready message, no form needed. */
  function setupWhatsAppLinks() {
    $$("[data-whatsapp]").forEach((link) => {
      link.href = whatsappUrl(link.dataset.whatsapp);
    });

    // Hide the floating button while the hero button or the contact form is on screen.
    const floating = $(".wa-float");
    const covered = [$(".hero"), $("#contact")].filter(Boolean);
    if (floating && "IntersectionObserver" in window) {
      const visible = new Set();
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target); else visible.delete(entry.target);
        });
        floating.classList.toggle("is-hidden", visible.size > 0);
      }, { threshold: 0.15 });
      covered.forEach((section) => observer.observe(section));
    }
  }

  function setNavigation(open) {
    dom.nav.classList.toggle("is-open", open);
    dom.menuToggle.setAttribute("aria-expanded", String(open));
    dom.menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  }

  function setupNavigation() {
    dom.menuToggle.addEventListener("click", () => {
      setNavigation(!dom.nav.classList.contains("is-open"));
    });

    $$(".nav-links a").forEach((link) => {
      link.addEventListener("click", () => setNavigation(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setNavigation(false);
    });
  }

  function openArticle(key) {
    const article = ARTICLES[key];
    if (!article) return;

    dom.articleTitle.textContent = article.title;
    const blocks = [];

    const intro = document.createElement("p");
    intro.textContent = article.paragraphs[0];
    blocks.push(intro);

    const heading = document.createElement("h3");
    heading.textContent = article.heading;
    blocks.push(heading);

    article.paragraphs.slice(1).forEach((copy) => {
      const paragraph = document.createElement("p");
      paragraph.textContent = copy;
      blocks.push(paragraph);
    });

    const closing = document.createElement("p");
    closing.textContent = article.closing;
    blocks.push(closing);

    dom.articleContent.replaceChildren(...blocks);
    dom.dialog.showModal();
  }

  function setupArticles() {
    $$(".article-open").forEach((button) => {
      button.addEventListener("click", () => openArticle(button.dataset.article));
    });

    [dom.dialogClose, dom.dialogDone].forEach((button) => {
      button.addEventListener("click", () => dom.dialog.close());
    });

    dom.dialog.addEventListener("click", (event) => {
      if (event.target === dom.dialog) dom.dialog.close();
    });
  }

  function init() {
    $("#year").textContent = new Date().getFullYear();
    setupNavigation();
    setupContactForm();
    setupWhatsAppLinks();
    setupArticles();
  }

  init();
})();
