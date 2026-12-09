// A rolagem dos menus não recolhe a barra. Reabrir os filtros reinicia a distância.
export function initScrollFilters({dock,isExpanded,collapse,expand=()=>{},view=window}) {
  let anchor=view.scrollY,previous=view.scrollY,scheduled=false,canCollapse=true;
  const reset=()=>{anchor=previous=view.scrollY;canCollapse=false;};
  const arm=()=>{if(!canCollapse){anchor=previous=view.scrollY;canCollapse=true;}};
  view.addEventListener('wheel',arm,{passive:true});
  view.addEventListener('touchstart',arm,{passive:true});
  view.addEventListener('pointerdown',arm,{passive:true});
  view.addEventListener('keydown',event=>{
    if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(event.key))arm();
  });
  view.addEventListener('scroll',()=>{
    if(scheduled)return;
    scheduled=true;
    view.requestAnimationFrame(()=>{
      scheduled=false;
      const current=view.scrollY;
      if(current<=12&&previous>12&&!isExpanded()){
        expand();reset();
      }
      const editing=dock.querySelector('.select-control.is-open')||dock.querySelector('#dock-filters')?.contains(dock.ownerDocument.activeElement);
      if(current<previous||!isExpanded()||editing)anchor=current;
      const stickyTop=parseFloat(view.getComputedStyle(dock).top)||0;
      if(isExpanded()&&canCollapse&&!editing&&current-anchor>64&&dock.getBoundingClientRect().top<=stickyTop+1){
        collapse();anchor=current;
      }
      previous=current;
    });
  },{passive:true});
  return reset;
}
