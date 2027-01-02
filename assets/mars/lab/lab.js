(() => {
  const cases = document.querySelectorAll('#cases button.case');
  for (const row of cases) {
    row.onclick = () => {
      cases.forEach(b=>b.setAttribute('aria-pressed',String(b===row)));
      document.querySelector('#cases output').textContent=row.dataset.info;
    };
  }
  if(cases.length) cases[0].click();
  const modes=document.querySelectorAll('#pump .mode');
  modes.forEach((button,n)=>button.onclick=()=>{
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    document.querySelectorAll('#pump .signals').forEach((s,j)=>s.hidden=n!==j);
  });
})();
