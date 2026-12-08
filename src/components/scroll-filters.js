// A rolagem dos menus não recolhe a barra. Reabrir os filtros reinicia a distância.
export function initScrollFilters({dock,isExpanded,collapse,view=window}) {
  let anchor=view.scrollY,previous=view.scrollY,scheduled=false;
  const reset=()=>{anchor=previous=view.scrollY;};
  view.addEventListener('scroll',()=>{
    if(scheduled)return;
    scheduled=true;
    view.requestAnimationFrame(()=>{
      scheduled=false;
      const current=view.scrollY;
      const editing=dock.querySelector('.select-control.is-open')||dock.querySelector('#dock-filters')?.contains(dock.ownerDocument.activeElement);
      if(current<previous||!isExpanded()||editing)anchor=current;
      const stickyTop=parseFloat(view.getComputedStyle(dock).top)||0;
      if(isExpanded()&&!editing&&current-anchor>64&&dock.getBoundingClientRect().top<=stickyTop+1){
        collapse();anchor=current;
      }
      previous=current;
    });
  },{passive:true});
  return reset;
}
