/** Shared by app/layout.tsx (server) and lib/theme.ts (client). */
export const THEME_KEY = "payad-theme";
export const BAR = { light: "#f6f4f1", dark: "#000000" } as const;

/**
 * Runs in <head> before first paint so the page never flashes the wrong theme.
 * Plain ES5 on purpose: it is inlined as a string, outside the bundler.
 * It also owns the theme-color tag (the phone's status bar colour), so layout.tsx sets none.
 */
export const THEME_SCRIPT = `(function(){
var K=${JSON.stringify(THEME_KEY)},B=${JSON.stringify(BAR)};
var mq=window.matchMedia("(prefers-color-scheme: dark)");
function pref(){try{var v=localStorage.getItem(K);return v==="light"||v==="dark"?v:"system"}catch(e){return "system"}}
function apply(){
var p=pref(),t=p==="system"?(mq.matches?"dark":"light"):p;
document.documentElement.setAttribute("data-theme",t);
var m=document.getElementById("payad-bar");
if(!m){m=document.createElement("meta");m.id="payad-bar";m.name="theme-color";document.head.prepend(m)}
m.content=B[t];
}
window.__payadApplyTheme=apply;
apply();
mq.addEventListener("change",apply);
})();`;
