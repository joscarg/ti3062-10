'use strict';

// Vidrio claro por defecto; el modo noche oscurece la hoja de trabajo.
(function () {
  let tema = 'claro';
  try { tema = localStorage.getItem('apariencia') || tema; } catch (e) { /* sin almacenamiento */ }
  document.documentElement.dataset.tema = tema;

  document.addEventListener('DOMContentLoaded', () => {
    const boton = document.getElementById('tema');
    const rotular = () => { boton.textContent = document.documentElement.dataset.tema === 'claro' ? 'Modo noche' : 'Modo día'; };
    boton.onclick = () => {
      const nuevo = document.documentElement.dataset.tema === 'claro' ? 'noche' : 'claro';
      document.documentElement.dataset.tema = nuevo;
      try { localStorage.setItem('apariencia', nuevo); } catch (e) { /* sin almacenamiento */ }
      rotular();
    };
    rotular();
  });
})();
