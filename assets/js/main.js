document.addEventListener("DOMContentLoaded", () => {
  // 1. Desplazamiento suave para todos los enlaces internos (#)
  const internalLinks = document.querySelectorAll('a[href^="#"]');

  internalLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        event.preventDefault();
        targetElement.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    });
  });

  // 2. Resaltar enlace activo en la barra superior según la sección visible
  const sections = document.querySelectorAll("section[id]");
  const navAnchors = document.querySelectorAll(".nav-links a:not(.btn-outline)");

  const updateActiveLink = () => {
    let currentSectionId = "";

    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 120;
      if (window.scrollY >= sectionTop) {
        currentSectionId = section.getAttribute("id");
      }
    });

    navAnchors.forEach((anchor) => {
      const href = anchor.getAttribute("href");
      if (href === `#${currentSectionId}`) {
        anchor.style.color = "var(--accent-cyan)";
      } else {
        anchor.style.color = "";
      }
    });
  };

  window.addEventListener("scroll", updateActiveLink);
  updateActiveLink();
});