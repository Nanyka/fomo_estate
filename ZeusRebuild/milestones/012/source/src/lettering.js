'use strict';
// Bitmap positions reference the top of the original glyph cell. Text uses
// the full sprite width as its advance, including the edge of the shadow.
const Lettering=(()=>{
  const aliases={'’':"'",'‘':"'",'“':'"','”':'"','–':'-','—':'-','×':'x','·':'.',' ':' '};
  const indices=new Map([...FONTS.chars].map((c,i)=>[c,i]));
  function layout(text,style,paint){
    const [base,space]=FONTS.styles[style]||FONTS.styles.bar;
    let advance=0;
    for(const ch of String(text)){
      const c=aliases[ch]||ch;
      if(c===' '){advance+=space;continue}
      const rect=FONTS.rects[base+(indices.get(c)??indices.get('?'))];
      if(paint)paint(rect,advance);
      advance+=rect[2];
    }
    return advance;
  }
  function width(text,style='bar'){return layout(text,style)}
  function draw(ctx,sheet,text,x,y,style='bar',align='left'){
    if(align==='center')x-=width(text,style)/2;
    else if(align==='right')x-=width(text,style);
    const left=Math.floor(x),top=Math.floor(y);
    return layout(text,style,([u,v,w,h],advance)=>{
      ctx.drawImage(sheet,u,v,w,h,left+advance,top,w,h);
    });
  }
  return {draw,width};
})();
