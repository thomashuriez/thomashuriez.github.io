/* Degrés : la suite d'un exercice au poids du corps une fois son maximum atteint. */
/* plafonds de lest : 10 kg sur un maintien, 20 kg à la barre de traction, 30 kg ailleurs ; ensuite, ce sont les variantes qui tournent */
const DEG={max:x=>x.sec?12:/trac/.test(x.q||"")?23:18,get(x,n){const tp=(x.tp||[3,1,1,1]).slice(),bar=/trac/.test(x.q||"");if(!(n>0))return {t:""};
 if(x.sec)return n===1?{t:"Degré 1 : contracte tout le corps au maximum pendant le maintien."}:n===2?{t:"Degré 2 : même maintien, respiration lente et complète, sans bouger."}:{t:`Degré ${n} : ajoute ${n-2} kg (disque, haltère ou sac).`,kg:n-2};
 if(n===1){tp[0]=5;return {t:"Degré 1 : descente en 5 secondes.",tp}}
 if(n===2){tp[1]=3;return {t:"Degré 2 : 3 secondes d'arrêt en position étirée.",tp}}
 if(n===3)return {t:"Degré 3 : une répétition et demie. Remonte à moitié, redescends, puis remonte en entier. Ça compte pour une."};
 if(/ela/.test(x.q||"")&&!bar)return {t:`Degré ${n} : élastique encore un cran plus fort. Si tu n'en as pas, double-le ou éloigne-toi du point d'ancrage.`};
 const kg=(n-3)*(bar?1:2);return {t:`Degré ${n} : ajoute ${kg} kg ${bar?"de lest, seulement sans aucune douleur au coude ou à l'épaule. Sinon, reste au degré 3":"(sac à dos, disque ou haltère contre toi)"}.`,kg}}};
