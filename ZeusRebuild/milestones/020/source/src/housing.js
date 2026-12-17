'use strict';
// Level numbers are the one-based rows of the common housing model.
// Only the shared requirements for goods, services and capacity apply here.
// Safety handles disease and crime. Appeal and tax rules remain separate.
const Housing=(()=>{
  const {levels,messages,fleeceStock}=HOUSING;
  const month=800;
  const label=level=>levels[level]?.name||'Vacant plot';
  const name=h=>h.rules?(h.residents||!h.level?h.rules[h.level].name:h.elite?'Vacant elite home':'Vacant plot'):label(h.residents?h.level:0);
  const capacityFor=h=>(h.rules||levels)[h.level||1].capacity;

  // Eight units is the highest household stock in the tutorial. The
  // half-full refill threshold and one unit per month are estimates.
  const needsFleece=h=>h.residents>0&&h.level>=3&&(h.fleece||0)<=fleeceStock/2;
  function giveFleece(h,units){
    if(!needsFleece(h)||!(units>0))return 0;
    const take=Math.min(Math.floor(units),fleeceStock-(h.fleece||0));
    h.fleece=(h.fleece||0)+take;
    return take;
  }

  function missing(h,now,culture,level){
    const rule=levels[level];
    if((h.food||0)<rule.food)return 'food';
    if(rule.water&&!(h.waterUntil>now))return 'water';
    if(culture<rule.culture)return 'culture';
    if((h.fleece||0)<rule.fleece)return 'fleece';
    return '';
  }
  function reason(h,now,culture=0){
    if(h.rules)return Residential.reason(h,now);
    if(h.route===null)return messages.road;
    if(!h.residents)return messages.vacant;
    const lapse=missing(h,now,culture,h.level);
    if(lapse)return messages[lapse+'Low'];
    if(!levels[h.level+1])return messages.supplied;
    return messages[missing(h,now,culture,h.level+1)||'growing'];
  }
  function lines(h,now,culture,width=500){
    const out=[];
    let line='';
    for(const word of reason(h,now,culture).split(/\s+/)){
      const next=line?line+' '+word:word;
      if(line&&Lettering.width(next,'white')>width){out.push(line);line=word}
      else line=next;
    }
    out.push(line);
    return out;
  }

  // Called after service visits, on the same ten-tick cadence as the
  // previous housing loop. Return true to recompute immigration vacancies.
  function tick(h,now,culture=0){
    if(!h.residents)return false;
    if(now>0&&now%month===0){
      if(h.food){
        h.ate=h.food>=Math.floor(((h.consumption||0)+h.residents)/10);
        h.consumption=(h.consumption||0)+h.residents;
        h.food=Math.max(0,h.food-Math.floor(h.consumption/10));
        h.consumption%=10;
      }
      if(h.fleece>0)h.fleece--;
      if(h.oil>0)h.oil--;
    }
    const before=h.level;
    if(h.food)h.emptySince=null;
    else if(before>1)h.emptySince??=now;
    // Loss of an underlying service takes precedence over fleece shortage.
    // Keep a full month of grace for a lapse before evicting any residents.
    if(before>1&&h.emptySince!=null&&now-h.emptySince>=month){
      h.level=1;
    }else if(before>=3&&missing(h,now,culture,3)){
      h.lapse??=now;
      if(now-h.lapse>=month)h.level=2;
    }else{
      h.lapse=null;
      if(before===4&&missing(h,now,culture,4)){
        h.fleeceLapse??=now;
        if(now-h.fleeceLapse>=month)h.level=3;
      }else{
        h.fleeceLapse=null;
        if(levels[before+1]&&!missing(h,now,culture,before+1)&&
           (before===1||now-(h.upgraded||0)>=Settlement.rate*2))h.level++;
      }
    }
    if(h.level===before)return false;
    h.upgraded=now;
    h.lapse=h.fleeceLapse=null;
    h.residents=Math.min(h.residents,capacityFor(h));
    return true;
  }
  return {label,name,capacityFor,needsFleece,giveFleece,reason,lines,tick};
})();
