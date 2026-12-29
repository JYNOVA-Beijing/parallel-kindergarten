'use strict';

// Keep the image links usable even when the browser has no dialog support.
const viewer = document.querySelector('.diagram-viewer');
if (viewer && typeof viewer.showModal === 'function') {
  const viewport = viewer.querySelector('#diagram-viewport');
  const image = viewport.querySelector('img');
  const scaleButton = viewer.querySelector('.diagram-scale');

  function setExpanded(expanded) {
    viewport.classList.toggle('is-expanded', expanded);
    scaleButton.textContent = expanded ? '还原' : '放大';
    viewport.scrollTo(0, 0);
  }

  document.querySelectorAll('.history-diagram a').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const figure = link.closest('figure');
      viewer.querySelector('#diagram-title').textContent = document.getElementById(link.getAttribute('aria-describedby')).textContent;
      viewer.querySelector('.diagram-description').textContent = figure.querySelector('img').alt;
      image.src = link.href;
      setExpanded(false);
      viewer.showModal();
    });
  });

  scaleButton.addEventListener('click', () => {
    setExpanded(!viewport.classList.contains('is-expanded'));
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
}
