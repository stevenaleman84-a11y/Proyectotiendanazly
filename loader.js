
document.documentElement.classList.add('loading');
const finish=()=>document.documentElement.classList.remove('loading');
addEventListener('load',()=>setTimeout(finish,250));setTimeout(finish,3000);
