try {
  if(localStorage.getItem('camara-pelo-brasil-theme')==='dark'){
    document.documentElement.dataset.theme='dark';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content','#0b171a');
  }
} catch { /* Armazenamento indisponível: mantém o tema claro. */ }
