// node tests/oficiales.test.js
const assert=require("assert");const {OFICIALES,corregir,cuenta,contadas,letras}=require("../oficiales.js");
const N={M1:65,M2:55,CL:65,CI:80};
assert.strictEqual(OFICIALES.length,16);
for(const o of OFICIALES){
  assert.strictEqual(o.k.length,N[o.p],o.id+" largo de clave");
  assert.ok(/^[A-EX]+$/.test(o.k),o.id+" letras");
  assert.strictEqual(o.a.length,5,o.id+" asteriscos");
  const cont=[...o.k].filter((_,i)=>cuenta(o,i+1)).length;
  assert.strictEqual(cont,contadas(o),o.id+" contadas vs tabla: "+cont+" vs "+contadas(o));
  assert.strictEqual(o.t[0],100,o.id);assert.strictEqual(o.t[o.t.length-1],1000,o.id);
  for(let i=1;i<o.t.length;i++)assert.ok(o.t[i]>o.t[i-1],o.id+" tabla creciente en "+i);
  assert.ok(o.url.startsWith("https://demre.cl/publicaciones/")&&o.clave.includes("clavijero"),o.id);
  // todo bueno = 1000; todo omitido = 100
  const todo={};[...o.k].forEach((l,i)=>todo[i+1]=l);
  assert.strictEqual(corregir(o,todo).puntaje,1000,o.id);
  const v=corregir(o,{});assert.strictEqual(v.puntaje,100);assert.strictEqual(v.omitidas.length,contadas(o));
  assert.ok(letras(o).length===(o.p==="CI"||o.k.includes("E")?5:4));
}
// caso concreto: Invierno 2025 M1 (i26-M1), 3 respuestas: una buena, una mala, una con asterisco
const o=OFICIALES.find(x=>x.id==="i26-M1");
const r=corregir(o,{1:"B",2:"C",10:"A"});
assert.strictEqual(r.buenas,1);assert.deepStrictEqual(r.malas,[2]);assert.strictEqual(r.puntaje,170);
assert.ok(r.noCuenta.includes(10)&&!r.malas.includes(10));assert.strictEqual(r.omitidas.length,58);
// pregunta eliminada no cuenta aunque se responda
const m=OFICIALES.find(x=>x.id==="i26-M2");assert.ok(corregir(m,{36:"A"}).noCuenta.includes(36));
console.log("OK",OFICIALES.length,"ensayos oficiales verificados");
