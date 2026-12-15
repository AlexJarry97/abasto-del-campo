const movie=document.querySelector('video');
const chapters=[...document.querySelectorAll('[data-at]')];
const highlight=()=>{
  const current=chapters.filter(el=>Number(el.dataset.at)<=movie.currentTime+0.005).pop()||chapters[0];
  chapters.forEach(el=>el.setAttribute('aria-current',String(current===el)));
};
let pending;
function seek(el) {
  if(pending)movie.removeEventListener("loadedmetadata",pending);
  if (movie.readyState < 1) {
    pending=()=>{movie.currentTime=Number(el.dataset.at)};
    movie.addEventListener('loadedmetadata',pending, {once:true});
    movie.preload='auto';
  } else movie.currentTime=Number(el.dataset.at);
}
function fromLink(){
  const here=chapters.find(el=>el.dataset.name===location.hash.slice(1));
  if(here)seek(here);
}
window.addEventListener('hashchange',fromLink);
movie.addEventListener('timeupdate',highlight);
movie.addEventListener('seeked',highlight);
chapters.forEach(el=>el.addEventListener('click',()=>{
  seek(el);
  movie.play().catch(()=>{movie.focus()});
  const bounds=movie.getBoundingClientRect();
  if(bounds.top<0||bounds.bottom>innerHeight)movie.scrollIntoView({block:'center'});
  if(location.protocol!=='file:')history.replaceState(null,'','#'+el.dataset.name);
}));
fromLink();
