/* Ruta PAES · intermediario del tutor (Cloudflare Worker).
   Guarda la clave de la API de Claude como secreto y solo atiende a quien envía el código de acceso.
   Secretos que hay que crear en el Worker:
     ANTHROPIC_API_KEY  clave de la API de Claude (console.anthropic.com)
     CODIGO             código de acceso que inventas tú; se escribe una vez en la app
   Almacén opcional (KV), con el nombre de enlace AVANCE: guarda el avance para verlo desde otro dispositivo.
   Variables opcionales:
     CORREOS            correos que pueden entrar sin código, separados por coma
     ORIGEN             dirección de la app (https://usuario.github.io) para aceptar solo ese sitio
     MODELO, MODELO_RAPIDO  para cambiar los modelos sin tocar el código */
const MODELO = "claude-opus-5-5";
const MODELO_RAPIDO = "claude-sonnet-5-5";

export default {
  async fetch(req, env) {
    const cors = {
      "access-control-allow-origin": env.ORIGEN || "*",
      "access-control-allow-headers": "content-type, x-codigo, x-perfil",
      "access-control-allow-methods": "GET, PUT, POST, OPTIONS",
      "access-control-max-age": "86400",
    };
    const responder = (status, obj) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json", ...cors } });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (!env.ANTHROPIC_API_KEY || !(env.CODIGO || env.CORREOS)) return responder(500, { error: "Faltan los secretos ANTHROPIC_API_KEY o CODIGO" });
    // Entra quien trae el código de acceso o un correo de la lista CORREOS (variable opcional, correos separados por coma)
    const perfil = (req.headers.get("x-perfil") || "").trim().toLowerCase();
    const lista = (env.CORREOS || "").toLowerCase().split(/[\s,;]+/).filter(Boolean);
    const conCodigo = !!env.CODIGO && req.headers.get("x-codigo") === env.CODIGO;
    if (!conCodigo && !(perfil && lista.includes(perfil))) return responder(401, { error: "Código de acceso incorrecto o correo no autorizado" });

    // Avance en la nube: un solo documento con todo el progreso
    if (new URL(req.url).pathname.endsWith("/avance")) {
      if (!env.AVANCE) return responder(501, { error: "Falta el almacén KV con el enlace AVANCE" });
      // Cada correo tiene su propio avance; sin correo se usa el avance general
      if (perfil && !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(perfil) || perfil.length > 120) return responder(400, { error: "Correo inválido" });
      const clave = perfil ? "avance:" + perfil : "principal";
      if (req.method === "GET") {
        const v = await env.AVANCE.get(clave);
        return v ? new Response(v, { status: 200, headers: { "content-type": "application/json", "cache-control": "no-store", ...cors } }) : responder(404, { error: "Sin avance guardado" });
      }
      if (req.method === "PUT") {
        const t = await req.text();
        if (t.length > 2000000) return responder(413, { error: "Avance demasiado grande" });
        try { const o = JSON.parse(t); if (!o || !o.e) throw 0; } catch (e) { return responder(400, { error: "Avance inválido" }); }
        await env.AVANCE.put(clave, t);
        return responder(200, { ok: true });
      }
      return responder(405, { error: "Método no permitido" });
    }
    if (req.method !== "POST") return responder(405, { error: "Solo POST" });

    let body;
    try { body = await req.json(); } catch (e) { return responder(400, { error: "JSON inválido" }); }
    const mensajes = body && body.messages;
    if (!Array.isArray(mensajes) || !mensajes.length || mensajes.length > 60) return responder(400, { error: "messages inválido" });

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: body.tier === "quick" ? (env.MODELO_RAPIDO || MODELO_RAPIDO) : (env.MODELO || MODELO),
        max_tokens: 8000,
        messages: mensajes,
        stream: !!body.stream,
      }),
    });
    return new Response(r.body, { status: r.status, headers: { "content-type": r.headers.get("content-type") || "application/json", "cache-control": "no-store", ...cors } });
  },
};
