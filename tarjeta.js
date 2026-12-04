(() => {
  const el = id => document.getElementById(id);
  const dialogo = el("mi-tarjeta"), boton = el("abrir-tarjeta");
  const url = new URL(location.href);
  const recibido = url.searchParams.has("t"), clave = "crisanta-tarjeta";
  let token = url.searchParams.get("t");
  if (recibido) {
    url.searchParams.delete("t");
    history.replaceState(history.state, "", url);
  } else {
    try { token = localStorage.getItem(clave); } catch {}
  }
  if (!token && !recibido) return;
  const abrir = () => { if (!dialogo.open) dialogo.showModal(); };
  async function consultar(mostrar) {
    if (mostrar) abrir();
    el("tarjeta-estado").textContent = "Consultando tu tarjeta…";
    el("sellos-tarjeta").replaceChildren();
    el("ultima-tarjeta").textContent = "";
    el("premio-tarjeta").hidden = true;
    el("codigo-tarjeta").textContent = "";
    el("reintentar-tarjeta").hidden = true;
    try {
      let datos = null;
      if (/^[A-Z2-9]{12}$/.test(token || "")) {
        const resp = await fetch("https://tugwensfpuagsggersvw.supabase.co/rest/v1/rpc/ver_tarjeta", {
          method: "POST", headers: {"Content-Type":"application/json", apikey:"sb_publishable_otmP9DN17EgBdMhcNjbhaQ_Lo6BFPDl"},
          body: JSON.stringify({p_token:token}), cache: "no-store", referrerPolicy: "no-referrer"
        });
        if (!resp.ok) throw new Error();
        datos = await resp.json();
      }
      if (!datos) {
        try { localStorage.removeItem(clave); } catch {}
        boton.hidden = true;
        el("tarjeta-estado").textContent = "Este enlace ya no está activo. Pide tu enlace actual en caja.";
        return;
      }
      try { localStorage.setItem(clave,token); } catch {}
      boton.hidden = false;
      el("titulo-tarjeta").textContent = "Hola, " + datos.nombre;
      el("tarjeta-estado").textContent = "Llevas " + datos.sellos + " de " + datos.total_sellos + " sellos.";
      for (let i=1; i<=datos.total_sellos; i++) {
        const sello = document.createElement("li");
        sello.textContent = i<=datos.sellos ? "★" : i===datos.total_sellos ? "🎁" : i;
        sello.className = i<=datos.sellos ? "lleno" : i===datos.sellos+1 ? "siguiente" : "";
        sello.setAttribute("aria-label", "Sello " + i + (i<=datos.sellos ? " obtenido" : " pendiente"));
        el("sellos-tarjeta").append(sello);
      }
      el("ultima-tarjeta").textContent = datos.ultima_compra ? "Última compra · " + new Date(datos.ultima_compra).toLocaleDateString("es-CO",{day:"numeric",month:"short",timeZone:"America/Bogota"}) + " · +" + datos.sellos_ultima_compra + " sellos" : "Tu tarjeta está lista para tu primera compra.";
      el("premio-tarjeta").hidden = !datos.premio;
      if (datos.premio) el("codigo-tarjeta").textContent = datos.premio.codigo;
      else el("ultima-tarjeta").textContent += " Al completar la tarjeta eliges un producto disponible en caja.";
    } catch {
      boton.hidden = false;
      el("tarjeta-estado").textContent = "No pudimos consultar tu tarjeta. Intenta de nuevo.";
      el("reintentar-tarjeta").hidden = false;
    }
  }
  boton.onclick = () => consultar(true);
  el("volver-catalogo").onclick = () => dialogo.close();
  el("reintentar-tarjeta").onclick = () => consultar(true);
  if (el("edad").classList.contains("ver")) el("edad-si").addEventListener("click", () => consultar(recibido), {once:true});
  else consultar(recibido);
})();
