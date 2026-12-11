(function(){var K="rc_lang",p=location.pathname,isSr=/^\/sr(\/|$)/.test(p),cur=isSr?"sr":"en";
function alt(l){var e=document.querySelector('link[rel="alternate"][hreflang^="'+l+'"]');if(e&&e.href)return e.href;var b=p.replace(/^\/sr(?=\/|$)/,"")||"/";return l=="sr"?"/sr"+(b=="/"?"":b):b}
function get(){try{return localStorage.getItem(K)}catch(e){return null}}
function set(l){try{localStorage.setItem(K,l)}catch(e){}}
var bot=/bot|crawl|spider|slurp|lighthouse|preview/i.test(navigator.userAgent),s=get(),ext=!document.referrer||document.referrer.indexOf(location.host)<0;
if(!bot){var want=s;if(!want){var l=((navigator.languages&&navigator.languages[0])||navigator.language||"").toLowerCase();want=/^(sr|hr|bs|sh|cnr)\b/.test(l)?"sr":"en";set(want)}
if(want!=cur&&(ext||!s)){location.replace(alt(want)+location.search+location.hash);return}}
function ui(){var st=document.createElement("style");st.textContent=".faq_question::-webkit-details-marker{display:none}";document.head.appendChild(st);
document.querySelectorAll(".lang-switch_link").forEach(function(a){var l=a.getAttribute("data-lang");a.href=alt(l);if(l==cur){a.classList.add("is-active");a.setAttribute("aria-current","true")}a.addEventListener("click",function(){set(l)})});
document.querySelectorAll(".faq_item").forEach(function(d){var i=d.querySelector(".faq_icon");function u(){if(i)i.classList.toggle("is-open",d.open)}u();d.addEventListener("toggle",u)})}
document.readyState=="loading"?document.addEventListener("DOMContentLoaded",ui):ui()})();
