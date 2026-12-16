/* Ruta PAES · ensayos oficiales del DEMRE.
   Aquí NO van las preguntas (son del DEMRE y se abren desde su sitio): solo el enlace a cada prueba,
   la clave oficial y la tabla de transformación de puntaje, tomadas de los clavijeros publicados en demre.cl.
   k: clave por pregunta (X = eliminada) · a: preguntas con asterisco (no cuentan para el puntaje)
   t: puntaje PAES según respuestas correctas (posición 0 = cero correctas) */
(function (root) {
  const D = "https://demre.cl/publicaciones/";
  const ED = {
    i27: { n: "Invierno 2026", adm: 2027, d: "2027/2027-26-", cl: "07-17-clavijero-paes-invierno-" },
    i26: { n: "Invierno 2025", adm: 2026, d: "2026/2026-25-", cl: "07-18-clavijero-paes-invierno-" },
    i25: { n: "Invierno 2024", adm: 2025, d: "2025/2025-24-", cl: "07-19-clavijero-paes-invierno-" },
    r24: { n: "Regular 2023", adm: 2024, d: "2024/2024-23-", cl: "12-28-clavijero-paes-" }
  };
  const CLAV = { M1: "m1", M2: "m2", CL: "competencia-lectora", CI: "ciencias-quimica" };
  const RAW = [
    // ---- Invierno 2026 (admisión 2027)
    ["i27", "M1", "06-17-paes-invierno-competencia-matematica1", "DCBCACACBDCADACADACADADCDBCBAABADCBDBBCBCBBABDDABDDCDBDBCBCBACDCB", [7, 22, 42, 45, 51],
      [100,173,196,216,236,255,273,290,305,318,331,345,360,375,389,399,408,417,426,438,452,467,480,490,498,504,511,519,530,543,558,571,582,590,597,603,611,622,635,650,664,676,685,694,704,716,730,746,761,775,789,804,821,840,860,880,903,927,955,986,1000]],
    ["i27", "M2", "06-15-paes-invierno-competencia-matematica2", "CDBDADDBCDDCBDBDCADCAACCCADCDDDBCCADBABXDBCDABCDCBCADDB", [15, 19, 29, 34, 53],
      [100,204,231,255,278,298,317,336,354,371,386,399,412,426,441,456,470,481,491,501,512,525,540,553,565,574,583,592,603,616,630,644,656,666,676,687,699,714,729,744,757,770,785,801,819,837,856,876,898,1000]],
    ["i27", "CL", "06-16-paes-invierno-competencia-lectora", "CABBDADDABCBDBAACADADDBCAAACABDDCCABCDDCACADDBCBABCABCDCABBAACDCC", [8, 15, 32, 41, 47],
      [100,149,172,193,214,234,253,269,284,298,313,330,347,361,373,383,393,404,417,432,447,461,472,480,487,495,504,516,531,546,560,571,580,587,594,603,614,629,644,659,671,680,689,699,711,725,741,758,772,786,799,814,832,852,871,892,913,936,963,991,1000]],
    ["i27", "CI", "06-16-paes-invierno-ciencias-quimica", "BADCEACCCBDEBCADDCBDCCBBCDADAAADADCBBCCBDCDACCAAABBDBDBDCDDACAADBCDDDABBDDDCDEDC", [51, 60, 64, 65, 71],
      [100,124,147,168,187,206,222,237,250,264,278,293,306,317,326,334,343,353,366,379,391,401,408,413,418,424,432,442,454,467,478,487,493,497,501,505,510,518,528,541,553,564,573,579,583,587,591,597,606,617,629,642,652,660,667,672,679,687,697,710,724,736,746,756,766,777,791,807,822,837,853,871,890,912,935,1000]],
    // ---- Invierno 2025 (admisión 2026)
    ["i26", "M1", "06-18-paes-invierno-competencia-matematica1", "BADABBBCCDDDCCDACCBADBCBBBDBADACCAAABBBCBBCBCCCCADDACCBAAABDDACCD", [10, 34, 36, 52, 65],
      [100,170,194,216,236,256,275,292,307,321,335,350,365,380,393,403,412,422,433,446,460,474,486,495,502,509,516,527,539,554,568,579,588,595,602,609,619,632,647,661,673,683,692,701,712,726,741,756,771,784,798,813,831,850,870,890,912,937,965,996,1000]],
    ["i26", "M2", "06-16-paes-invierno-competencia-matematica2", "CDCDAABCBDCBBCBCBDCBDDBDCABACADDBDAXDBACDDDBBADBDDBBABA", [27, 34, 50, 54, 55],
      [100,174,204,231,256,278,298,317,336,354,371,386,400,413,427,443,458,471,482,493,503,515,529,544,557,569,578,588,599,611,626,640,654,665,676,687,701,716,732,747,762,776,793,811,830,850,871,894,919,1000]],
    ["i26", "CL", "06-17-paes-invierno-competencia-lectora", "CDCAACDBCCDDCDBDBCBDCACCBACBABCADDDABBDABABBADCBCABAADCAADDCBACCB", [10, 22, 23, 52, 58],
      [100,158,179,200,220,240,258,274,288,303,318,335,351,365,377,386,396,408,422,437,453,465,475,483,491,499,510,523,538,553,566,575,583,590,598,608,621,636,652,665,676,685,693,703,716,732,748,763,777,790,803,818,836,855,874,893,914,936,961,988,1000]],
    ["i26", "CI", "06-17-paes-invierno-ciencias-quimica", "BACAAABCDBBDCCDDDCDABDCACACBADAABBDCACCDAADBBDBBCDACCDDDBADCDBBDBBCDBDCBCAAAADAD", [36, 55, 56, 57, 77],
      [100,141,164,185,204,222,238,252,267,282,297,310,321,330,339,349,361,374,387,398,406,412,418,424,431,441,453,466,478,487,493,497,501,505,511,518,529,541,554,564,573,579,583,586,590,596,604,614,627,639,650,659,665,670,675,682,691,702,715,728,739,749,757,766,777,790,805,819,834,848,863,880,900,920,943,1000]],
    // ---- Invierno 2024 (admisión 2025)
    ["i25", "M1", "06-19-paes-invierno-competencia-matematica1", "BAABDCBCBCCDABABDCACCCBBDBACBADDCBACDACCBCDCADCDBDBCBCCCDBBDDBCBC", [18, 49, 50, 56, 61],
      [100,190,214,235,256,275,293,308,323,337,353,369,383,396,406,415,425,437,451,465,479,489,497,504,511,519,530,544,558,571,582,590,596,603,611,621,634,648,662,674,683,691,700,710,723,738,753,767,780,792,806,822,839,858,877,896,918,942,968,997,1000]],
    ["i25", "M2", "06-17-paes-invierno-competencia-matematica2", "CCBCDBCEABABDCDACBCCBXCCDBDCCCCBAAADAAAABBAACADAADBCDCA", [20, 27, 35, 43, 45],
      [100,181,212,240,265,287,308,327,347,365,381,396,409,424,439,455,469,481,491,502,514,528,542,556,567,577,586,596,609,623,637,651,662,672,683,695,710,725,740,755,768,783,800,818,837,856,877,900,926,1000]],
    ["i25", "CL", "06-18-paes-invierno-competencia-lectora", "CABDCBBCBDCADACCDBBDCADCAADBCCBBDDABAAADCBBBAACCBADBCADBDAABDDCAC", [3, 16, 45, 55, 62],
      [100,132,156,179,200,220,240,258,274,288,303,319,335,352,366,377,387,397,408,422,438,453,466,476,484,491,499,510,524,540,554,567,576,584,591,600,611,625,640,655,668,679,688,697,709,724,740,756,771,785,799,814,832,851,871,891,912,936,962,991,1000]],
    ["i25", "CI", "06-18-paes-invierno-ciencias-quimica", "ACDADADBADDEAEAEDDDDBDDCBEACABADDDBDCCCACACBBACDCDBCAABAABCCCAADCADAABCCDCBCDDDD", [36, 57, 64, 65, 66],
      [100,143,164,183,201,218,233,247,260,274,289,302,314,324,332,340,350,362,375,388,398,406,412,417,422,429,438,450,463,475,484,491,496,500,504,508,515,524,536,549,560,570,576,581,585,589,594,601,611,623,635,647,656,663,669,674,681,689,701,714,727,738,748,757,766,778,791,806,821,836,850,866,884,904,925,1000]],
    // ---- Regular 2023 (admisión 2024)
    ["r24", "M1", "11-29-paes-regular-competencia-matematica1", "BCBBCBDBCBABCABACADCBCCCBDDAABACBADDCBCBCBCBACBCCDCACDCBCBBBDDCDB", [27, 34, 36, 38, 47],
      [100,173,199,222,243,264,283,300,316,330,346,362,378,392,403,413,424,436,450,465,478,489,498,505,513,523,535,549,563,575,585,593,599,607,616,628,642,657,669,679,688,696,705,717,731,746,761,773,785,797,811,827,844,861,879,897,917,939,963,989,1000]],
    ["r24", "M2", "11-27-paes-regular-competencia-matematica2", "ECBCECAADEACAADBCBDACCAAABBCBAADBBDCAEDCDCAADBAACEBCEBA", [2, 9, 11, 23, 37],
      [100,163,195,223,248,271,292,312,330,348,366,381,395,408,422,437,452,466,478,488,498,509,522,537,551,563,573,582,592,603,616,631,645,657,667,678,689,703,718,734,748,762,776,792,810,829,848,868,890,915,1000]],
    ["r24", "CL", "11-28-paes-regular-competencia-lectora", "CDADCBBDCABABBADADDBACACDCDCAACCBCDDBCBABBACDCCABABCACBDBDBADCCDC", [1, 15, 37, 46, 63],
      [100,114,140,163,183,203,223,242,260,275,288,302,317,334,350,364,375,385,394,405,418,434,449,463,473,481,489,496,506,519,534,549,563,573,582,589,597,607,620,636,651,665,676,686,696,707,721,738,754,770,784,799,815,833,854,874,896,918,944,972,1000]],
    ["r24", "CI", "11-28-paes-regular-ciencias-quimica", "DADACBCACECEDDCACBDECCBDBABAACBDDCDCCCBCBDBCACECCCBACADCADBAADBDBABDCABEDDCBBBAC", [25, 37, 47, 63, 76],
      [100,143,165,185,203,221,236,250,264,278,293,306,318,327,335,345,356,368,382,393,403,409,415,420,426,435,446,459,471,482,489,495,499,503,507,513,522,533,546,558,568,575,580,584,588,593,599,609,620,633,645,655,662,667,672,678,686,696,708,722,734,744,752,760,770,781,795,810,824,837,851,866,883,901,921,1000]]
  ];
  const OFICIALES = RAW.map(([e, p, slug, k, a, t]) => {
    const ed = ED[e];
    return { id: e + "-" + p, p, nombre: ed.n, adm: ed.adm, k, a, t,
      url: D + ed.d + slug + "-p" + ed.adm,
      clave: D + ed.d + ed.cl + CLAV[p] + "-p" + ed.adm };
  });
  /* Material oficial sin clave cargada en la app: se corrige a mano con el clavijero del DEMRE. */
  const OTROS = [
    ["Selección de preguntas PAES Regular 2026 (admisión 2027)", D + "2027/pruebas-oficiales-paes-regular-p2027"],
    ["Selección de preguntas PAES Regular 2025 (admisión 2026)", D + "2026/pruebas-oficiales-paes-regular-p2026"],
    ["Selección de preguntas PAES Regular 2024 (admisión 2025)", D + "2025/pruebas-oficiales-paes-regular-p2025.php"],
    ["PAES de Invierno 2023 (admisión 2024)", D + "listado-2024"],
    ["PAES Regular 2022 (admisión 2023)", D + "listado-2023"]
  ];
  const cuenta = (of, n) => of.k[n - 1] !== "X" && !of.a.includes(n);
  const contadas = of => of.t.length - 1;
  /* Cuántas alternativas mostrar en la hoja: 5 en Ciencias y en las pruebas cuya clave usa la E. */
  const letras = of => (of.p === "CI" || of.k.includes("E")) ? "ABCDE" : "ABCD";
  /* resp: objeto {númeroDePregunta: letra}. Devuelve el detalle de la corrección y el puntaje PAES. */
  function corregir(of, resp) {
    const r = { buenas: 0, total: contadas(of), malas: [], omitidas: [], noCuenta: [], puntaje: 0 };
    for (let n = 1; n <= of.k.length; n++) {
      const x = resp && resp[n];
      if (!cuenta(of, n)) { r.noCuenta.push(n); continue; }
      if (!x) r.omitidas.push(n); else if (x === of.k[n - 1]) r.buenas++; else r.malas.push(n);
    }
    r.puntaje = of.t[r.buenas];
    return r;
  }
  const api = { OFICIALES, OTROS, corregir, cuenta, contadas, letras };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.RutaOficiales = api;
})(typeof self !== "undefined" ? self : this);
