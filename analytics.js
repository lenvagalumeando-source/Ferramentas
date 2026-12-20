/* CAA LAB EN GALEGO — estatísticas de uso voluntarias.
 * Configuración común: introduce só o nome público da conta GoatCounter.
 * Sen conta configurada ou sen permiso da persoa visitante, non hai peticións.
 */
(() => {
  "use strict";
  const ACCOUNT = "caalabengalego"; // Ex.: nome-da-tua-conta (non introducir un contrasinal)
  const toolIds = new Set(["mapa-barreiras"]);
  const actions = new Set(["acceso","informe-xerado","imprimir-solicitado","descarga-txt-solicitada","idioma-gl","idioma-es"]);
  const configured = /^[a-z0-9][a-z0-9-]{0,62}$/.test(ACCOUNT) && location.protocol === "https:";
  let allowed = false, mounted = false, toolId = "", currentLanguage = "gl";
  let checkbox, textLabel, description, privacy;
  const i18n = {
    gl: {title:"Estatísticas de uso (opcionais)",label:"Acepto contribuír ás estatísticas de uso",description:"Se activas esta opción, enviaremos a GoatCounter só o nome da ferramenta e as accións realizadas (acceso, xerar informe, solicitar impresión ou descarga e idioma). Nunca o contido do formulario. O servizo recibe datos técnicos habituais da conexión; non almacena a IP nin usa cookies de seguimento segundo a súa política. Podes desactivar a opción en calquera momento. Non afecta ao uso da ferramenta.",privacy:"Privacidade de GoatCounter"},
    es: {title:"Estadísticas de uso (opcionales)",label:"Acepto contribuir a las estadísticas de uso",description:"Si activas esta opción, enviaremos a GoatCounter solo el nombre de la herramienta y las acciones realizadas (acceso, generar informe, solicitar impresión o descarga e idioma). Nunca el contenido del formulario. El servicio recibe datos técnicos habituales de la conexión; no almacena la IP ni usa cookies de seguimiento según su política. Puedes desactivar la opción en cualquier momento. No afecta al uso de la herramienta.",privacy:"Privacidad de GoatCounter"}
  };
  function record(action) {
    if (!configured || !allowed || !toolIds.has(toolId) || !actions.has(action)) return;
    // Rutas constantes: ningún campo de usuario, URL de la página, nombre o texto.
    const url = new URL("https://" + ACCOUNT + ".goatcounter.com/count");
    url.searchParams.set("p","/caa-lab/" + toolId + "/" + action);
    try {
      fetch(url.href,{method:"GET",mode:"no-cors",credentials:"omit",cache:"no-store",keepalive:true,referrerPolicy:"no-referrer"}).catch(()=>{});
    } catch (_) { /* A falta de conexión nunca impide usar a ferramenta. */ }
  }
  function setLanguage(next, count = false) {
    if (next !== "gl" && next !== "es") return;
    const changed = currentLanguage !== next;
    currentLanguage=next;
    const d=i18n[next];
    if(mounted){document.getElementById("caa-stats-heading").textContent=d.title;textLabel.textContent=d.label;description.textContent=d.description;privacy.textContent=d.privacy}
    if(count && changed)record(next==="gl"?"idioma-gl":"idioma-es");
  }
  function mount(id, container, lang) {
    if(!configured || !toolIds.has(id) || !container || mounted)return;
    toolId=id;mounted=true;
    const section=document.createElement("section");section.className="notice";section.setAttribute("aria-labelledby","caa-stats-heading");
    const title=document.createElement("strong");title.id="caa-stats-heading";
    description=document.createElement("p");description.id="caa-stats-description";
    const label=document.createElement("label");label.style.display="flex";label.style.alignItems="center";label.style.gap="10px";label.style.marginTop="12px";
    checkbox=document.createElement("input");checkbox.type="checkbox";checkbox.style.width="24px";checkbox.style.height="24px";checkbox.style.minHeight="0";checkbox.style.flex="0 0 24px";checkbox.style.accentColor="#164b42";checkbox.setAttribute("aria-describedby","caa-stats-description");
    textLabel=document.createElement("span");label.append(checkbox,textLabel);
    privacy=document.createElement("a");privacy.href="https://www.goatcounter.com/help/privacy";privacy.target="_blank";privacy.rel="noopener noreferrer";privacy.style.display="inline-block";
    section.append(title,description,label,privacy);container.append(section);
    checkbox.addEventListener("change",()=>{const wasAllowed=allowed;allowed=checkbox.checked;if(allowed&&!wasAllowed){record("acceso");record(currentLanguage==="gl"?"idioma-gl":"idioma-es")}});
    setLanguage(lang);
  }
  window.CAALabStats=Object.freeze({mount,setLanguage,record});
})();
