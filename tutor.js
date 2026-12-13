/* Ruta PAES · conexión del tutor.
   La app habla con un intermediario (Cloudflare Worker) que guarda la clave de la API.
   Aquí no va ninguna clave: la dirección del Worker y el código de acceso se guardan en el dispositivo. */
(function () {
  "use strict";
  var LS = "rutapaes.tutor.v1";
  var WORKER = "https://ruta-paes-tutor.t-carbone-o.workers.dev"; // dirección del intermediario (no es un secreto)
  var LSCOD = "rutapaes.codigo";
  function lee(st) { try { return JSON.parse(st.getItem(LS)); } catch (e) { return null; } }
  // La sesión vive en sessionStorage; si se eligió "recordar", también en localStorage.
  function config() {
    var c = lee(sessionStorage) || lee(localStorage) || {};
    if (!c.url) c.url = WORKER;
    try { if (c.codigo && !localStorage.getItem(LSCOD)) localStorage.setItem(LSCOD, c.codigo); if (!c.codigo) c.codigo = localStorage.getItem(LSCOD) || ""; } catch (e) {}
    return c;
  }
  function salir() { try { sessionStorage.removeItem(LS); localStorage.removeItem(LS); } catch (e) {} }
  function guardar(url, codigo, mirar, correo, recordar) {
    var o = JSON.stringify({ url: url || WORKER, codigo: codigo || "", mirar: !!mirar, correo: String(correo || "").trim().toLowerCase() });
    try { sessionStorage.setItem(LS, o); if (codigo) localStorage.setItem(LSCOD, codigo); if (recordar === false) localStorage.removeItem(LS); else localStorage.setItem(LS, o); } catch (e) {}
  }
  function fallo(code, message) { return { code: code, message: message }; }

  // Achica las fotos del teléfono antes de enviarlas (máx. 1600 px, JPEG)
  function aBase64(blob) {
    return new Promise(function (ok, mal) {
      var listo = function (b) { var r = new FileReader(); r.onload = function () { var s = String(r.result); ok({ media_type: s.slice(5, s.indexOf(";")), data: s.slice(s.indexOf(",") + 1) }); }; r.onerror = mal; r.readAsDataURL(b); };
      if (!window.createImageBitmap) return listo(blob);
      createImageBitmap(blob).then(function (bm) {
        var k = Math.min(1, 1600 / Math.max(bm.width, bm.height)), c = document.createElement("canvas");
        c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
        c.getContext("2d").drawImage(bm, 0, 0, c.width, c.height);
        c.toBlob(function (b) { listo(b || blob); }, "image/jpeg", 0.85);
      }, function () { listo(blob); });
    });
  }

  async function llamar(body, onText) {
    var c = config();
    if (!c.url) throw fallo("not_configured", "Falta conectar el tutor");
    var r;
    try { r = await fetch(c.url, { method: "POST", headers: { "content-type": "application/json", "x-codigo": c.codigo || "", "x-perfil": c.correo || "" }, body: JSON.stringify(body) }); }
    catch (e) { throw fallo("unavailable", "Sin conexión con el tutor"); }
    if (!r.ok) throw fallo(r.status === 429 || r.status === 529 ? "rate_limited" : r.status === 401 || r.status === 403 ? "not_granted" : "unavailable", "Error " + r.status);
    if (!body.stream) {
      var j = await r.json();
      return { text: (j.content || []).filter(function (b) { return b.type === "text"; }).map(function (b) { return b.text; }).join(""), truncated: j.stop_reason === "max_tokens" };
    }
    var lector = r.body.getReader(), dec = new TextDecoder(), buf = "", texto = "";
    for (;;) {
      var p = await lector.read(); if (p.done) break;
      buf += dec.decode(p.value, { stream: true });
      var lineas = buf.split("\n"); buf = lineas.pop();
      for (var i = 0; i < lineas.length; i++) {
        var l = lineas[i]; if (l.indexOf("data:") !== 0) continue;
        var ev; try { ev = JSON.parse(l.slice(5)); } catch (e) { continue; }
        if (ev.type === "content_block_delta" && ev.delta && ev.delta.type === "text_delta") { texto += ev.delta.text; if (onText) onText({ text: texto, delta: ev.delta.text }); }
        else if (ev.type === "error") throw fallo(ev.error && ev.error.type === "rate_limit_error" ? "rate_limited" : "unavailable", "Error del tutor");
      }
    }
    return { text: texto, truncated: false };
  }

  async function sample(input, opts) {
    opts = opts || {};
    var mensajes = typeof input === "string" ? [{ role: "user", content: input }] : input.map(function (m) { return { role: m.role, content: m.content }; });
    if (opts.images && opts.images.length) {
      var bloques = [];
      for (var i = 0; i < opts.images.length; i++) { var im = await aBase64(opts.images[i]); bloques.push({ type: "image", source: { type: "base64", media_type: im.media_type, data: im.data } }); }
      bloques.push({ type: "text", text: mensajes[0].content });
      mensajes[0] = { role: "user", content: bloques };
    }
    return llamar({ messages: mensajes, tier: opts.modelTier || "default", stream: !!opts.onText }, opts.onText);
  }
  sample.json = async function (input, opts) {
    var r = await sample(input, { modelTier: opts && opts.modelTier });
    var m = r.text.match(/\{[\s\S]*\}/);
    return JSON.parse(m ? m[0] : r.text);
  };
  sample.limits = async function () { return { images: true }; };

  async function probar() { var r = await sample("Responde solo con la palabra: ok", { modelTier: "quick" }); if (!r.text) throw fallo("unavailable", "Respuesta vacía"); return true; }

  // Avance en la nube: el mismo Worker lo guarda (almacén KV "AVANCE"), protegido por el código de acceso.
  async function pedir(metodo, cuerpo) {
    var c = config(); if (!c.url) throw fallo("not_configured", "Falta conectar");
    var r;
    try { r = await fetch(c.url.replace(/\/+$/, "") + "/avance", { method: metodo, headers: { "content-type": "application/json", "x-codigo": c.codigo || "", "x-perfil": c.correo || "" }, body: cuerpo }); }
    catch (e) { throw fallo("unavailable", "Sin conexión"); }
    if (r.status === 404) return null;
    if (r.status === 501) throw fallo("sin_nube", "El Worker no tiene el almacén AVANCE");
    if (!r.ok) throw fallo(r.status === 401 || r.status === 403 ? "not_granted" : "unavailable", "Error " + r.status);
    return r.json();
  }
  var nube = { leer: function () { return pedir("GET"); }, guardar: function (o) { return pedir("PUT", JSON.stringify(o)); } };

  window.RutaTutor = { config: config, guardar: guardar, salir: salir, probar: probar, sample: sample, nube: nube };
  // La app pide sus capacidades con claude.use(); fuera de Claude las entrega este archivo.
  window.claude = { use: async function (n) { return n === "sample" && config().correo ? sample : null; } };
})();
