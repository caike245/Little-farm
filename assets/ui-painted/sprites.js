/* Painted interface sprites for Little Farm. No network requests or system emoji. */
const farmSpriteData = (() => {
  const gradients = {
    gold: ['#fff4a0','#eeb13c','#ad5b27'],
    wood: ['#d5945d','#915637','#573b35'],
    turf: ['#d1e683','#85aa53','#335e49'],
    berry: ['#ffaf85','#ca5454','#78334a'],
    cream: ['#fff8cd','#efcc89','#b9824c'],
    sage: ['#d3f0d8','#76ac9a','#345d5b'],
    blue: ['#d4f4ef','#6db0bd','#406784'],
    violet: ['#dce2fc','#a99ac5','#675a89'],
    orange: ['#ffdb92','#e69249','#9b4430']
  };
  const defs = Object.entries(gradients).map(([id,colors]) =>
    '<linearGradient id="'+id+'" x1="0%" y1="0%" x2="26%" y2="100%"><stop stop-color="'+colors[0]+'"/><stop offset=".55" stop-color="'+colors[1]+'"/><stop offset="1" stop-color="'+colors[2]+'"/></linearGradient>'
  ).join('');
  const fill = (p) => 'url(#'+p+')';
  const path = (p,d,s='#51372d',w=2) =>
    '<path d="'+d+'" fill="'+(p in gradients ? fill(p) : p)+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
  const shine = (d,s='#fff2c5',o=.72,w=1.4) =>
    '<path d="'+d+'" fill="none" opacity="'+o+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
  const ellipse = (cx,cy,rx,ry,p,s='none',op=1,w=1.6) =>
    '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+(p in gradients ? fill(p) : p)+'" stroke="'+s+'" opacity="'+op+'" stroke-width="'+w+'"/>';
  const box = (x,y,w,h,r,p,s='#51372d') =>
    '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+(p in gradients ? fill(p) : p)+'" stroke="'+s+'" stroke-width="2"/>';
  const shadow = ellipse(24,42,21,3.4,'#3c251d','none',.25);
  const screw = (x,y) => ellipse(x,y,1.6,1.6,'gold','#73452a');
  const sparkle = (x,y,s=4) => path('#fff2b3','M'+x+' '+(y-s)+' l1 '+(s-1)+' '+(s-1)+' 1 -'+(s-1)+' 1 -1 '+(s-1)+' -1 -'+(s-1)+' -'+(s-1)+' -1 '+(s-1)+' -1z','none');
  const hut = () =>
    path('cream','M10 22 24 12 38 22 39 36Q34 41 10 38Z')+
    path('wood','M18 38v-11q0-3 6-3t6 4v11Z')+
    path('berry','M5 24 22 7q2-2 5 1l16 15-3 4L24 15 9 29Z')+
    path('orange','M31 12V5l7 2v12Z','#6f412a',1.7)+
    path('berry','M27 8 43 23l-3 4-16-12Z','none')+
    shine('M9 23 22 10l4 0 11 10M21 30v5')+
    ellipse(26,33,1,1,'#fbc675')+
    box(31,26,5,6,1,'blue','#6c4d35')+
    shine('M34 27v3M32 29h4','#ffebae',.9,1);
  const badges = {};
  badges.farm = shadow+
    path('turf','M4 36q2-6 11-6 5-5 12-3 10-2 16 8 5 6-6 8H11q-11-1-7-7Z','#466345')+
    hut()+shine('M6 37q4-1 9 0m17 2q6-3 9-2','#d6e9aa',.8,1.3)+
    path('turf','M6 40q-3-7 3-6 2 2 2 4 1-5 5-4 2 3-3 7Z','#5c713e',1.15)+
    ellipse(7,34,1.6,1.5,'#f7a3a1')+ellipse(13,35,1.3,1.2,'#f5dd73');
  badges.home = shadow+hut()+sparkle(41,11,4);
  badges.inventory = shadow+
    path('wood','M7 22 12 13h23l7 9-2 16q-1 4-5 4H13q-4 0-5-4Z')+
    path('orange','M6 21 10 12q1-2 5-3h18q5 1 8 6l2 8-6 4H10Z')+
    path('wood','M9 24q14 5 31 0l-1 14q0 2-3 2H13q-3 0-3-3Z')+
    path('cream','M13 25v14l4 1V25Zm20 0v15l4-1V24Z','#704b39',1.4)+
    box(20,23,9,10,2,'gold')+path('#59432c','M23 26q2-2 3 0 1 2-1 2l1 3h-3l1-3q-2 0-1-2Z','none')+
    shine('M10 21q3-7 6-8h16l5 3M17 18h12')+shine('M12 34q4-1 6 0m10 3q6-2 10-2','#edbd89',.55,1)+
    screw(14,28)+screw(35,29);
  badges.shop = shadow+
    path('wood','M7 19h34v20l-4 4H10l-4-4Z')+
    box(11,23,26,12,2,'cream')+
    path('berry','M5 10q2-2 7-2h24q5 1 8 4l2 10q-2 4-7 1-5 5-10 0-4 5-10 0-6 4-10 0-4 2-7-1Z')+
    path('cream','M12 9h7l-2 12q-3 5-7 1Zm12 0h8l3 13q-2 4-7 2Z','#975347',1.3)+
    path('turf','M13 34q-2-7 3-5 2-1 3 3 1-4 6-4 3 2 1 6Z','#5f5938',1.4)+
    path('orange','M28 33q-1-5 2-6 3-1 5 4l-1 3Z','#824f33',1.3)+
    shine('M7 12q8-2 30-1M10 38h27')+screw(11,39)+screw(36,39);
  badges.ranking = shadow+
    path('gold','M13 9 4 11l1 9q3 9 13 9l4-5-3-5q-7 4-9-5l5-1Zm22 0 9 2-1 9q-3 9-13 9l-4-5 3-5q7 4 9-5l-5-1Z','#725030')+
    path('wood','M14 37q3-4 10-4t10 4v4q-10 4-20 0Z')+
    path('gold','M19 24h10l-2 10 5 1v3H16v-3l5-1Z','#765129')+
    path('gold','M11 8q13-6 26 0-1 20-12 22-12-2-14-22Z','#785026')+
    shine('M13 9q11-4 21 0M15 13q1 9 7 12','#fff4b3',1,2)+
    ellipse(25,17,5.5,5.5,'#cf8a38','none',.64)+sparkle(25,17,4);
  badges.settings = shadow+
    path('sage','M17 8l2-6h10l2 7 5 2 6-3 5 8-4 6v5l4 5-5 8-6-3-5 2-2 6H19l-2-6-5-2-6 3-5-8 4-5v-5l-4-6 5-8 6 3Z','#344b47')+
    ellipse(24,23.5,13,13,'blue','#405653')+
    ellipse(24,23.5,7.4,7.4,'#29443f','#44605a',1,1.6)+
    shine('M13 18q4-10 13-7M6 16l2-4 4 2M20 5h5M36 13l4-2 3 5','#e6f5cc',.92,1.5)+
    shine('M15 26q4 8 12 7','#d5e9b4',.68,1.3);
  badges.star = shadow+
    path('gold','M24 2q2 0 3 3l5 11 12 2q4 1 1 4l-9 8 2 12q0 4-4 2l-10-6-11 6q-4 2-3-2l2-12-9-8q-3-3 1-4l12-2 5-11q1-3 3-3Z','#704425',2.4)+
    path('#c17b33','M12 30l12 5 12-5 2 12-4 2-10-6-11 6-3-2Z','none')+
    shine('M23 7l-5 12-11 2m24-2 9 2M16 31l-2 8','#fff7a8',.95,2.2)+
    ellipse(22,15,1.6,1.8,'#fff7c5','none',.75);
  badges.coin = shadow+
    ellipse(25.5,24,17,19,'orange','#754526',1,2)+
    ellipse(21.5,22.5,17,19,'gold','#754526',1,2)+
    ellipse(21.5,22.5,12,14,'orange','#be792d')+
    path('gold','M21 13q4 0 5 4l-2 2-2-2q-3-1-3 2l1 2h5v4h-6q0 1-1 3h8v4H15l-1-3q2-2 2-4h-2v-4h2l-1-3q0-5 6-5Z','#995b26',1.1)+
    shine('M8 19q2-10 10-13m6-1 5 2M35 24v5','#fff9c0',.9,2);
  badges.lock = shadow+
    path('sage','M11 21v-7a13 13 0 0 1 26 0v7h-6v-6a7 7 0 0 0-14 0v6Z','#344740')+
    box(6,18,36,24,6,'gold')+
    path('#59402c','M24 24q5 0 5 4 0 3-3 4l2 5h-8l2-5q-3-1-3-4 0-4 5-4Z','#744732',1)+
    shine('M13 15q0-9 8-10m-11 22v-3q0-3 3-3h20')+screw(10,36)+screw(37,36);
  function round(p,mark) {
    return shadow+ellipse(24,23,19.5,19.5,p,'#51372d',1,2.3)+
      ellipse(24,23,15.5,15.5,p,'#fff3c0',.55,1.4)+
      shine('M9 20q2-12 14-13l7 1','#fff3d7',.8,2.1)+mark;
  }
  badges.close = round('berry',path('cream','M17 13l7 7 7-7 4 4-7 7 7 7-4 4-7-7-7 7-4-4 7-7-7-7Z','#864742',1.5));
  badges.plus = round('turf',path('cream','M21 13h6v8h8v6h-8v8h-6v-8h-8v-6h8Z','#476244',1.5));
  badges.check = round('turf',path('cream','m12 24 4-4 6 6 11-12 4 4-15 17Z','#476244',1.5));
  badges.back = round('sage',path('cream','M12 24 24 13l4 4-5 4h12v7H23l5 4-4 4Z','#4d6957',1.5));
  badges.play = round('turf',path('cream','M19 13q1-1 3 0l12 8q3 2 0 4l-12 9q-3 2-3-1Z','#486747',1.5));
  badges.edit = shadow+
    path('cream','M7 21q5-7 13-2l8 20Q20 46 9 40Z')+
    path('blue','M18 38q-8 1-10-5 0 9-5 10 14 4 17-3Z','#404d54',1.6)+
    path('wood','M14 30 34 5q4-4 7 0t-1 7L22 35Z','#644028')+
    path('sage','M11 33l5-7 9 7-5 7Z','#4c675d')+
    shine('M23 25 38 7M16 34l4 4','#ffdfa8',.85,1.7);
  badges.construction = shadow+
    path('wood','M12 42q-4-2-2-5l17-23 6 5-15 24q-4 2-6-1Z')+
    path('sage','M13 12 21 3q12-2 18 8l-4 7 1 7-8 1-8-7-4 2-5-6Z','#3e504f')+
    shine('M16 13l7-7q7-1 13 5M13 38l9-12','#f9ebbc',.85,2);
  badges.seed = shadow+
    path('cream','M11 9q1-4 5-4h17q4 0 4 4l3 28q0 4-4 5H12q-4 0-4-5Z')+
    path('orange','M11 9q10 2 26 0l1 4H10Z','#975e3f',1.3)+
    ellipse(24,26,12,10,'#ffe6a6','#bd915d')+
    path('turf','M23 33q-4-7 1-12 4-5 11-3-1 7-8 9-3 2-4 6ZM23 30q-8-1-9-8 8-1 10 7Z','#57653a',1.3)+
    shine('M12 17v16m1 5h10','#fff7d8',.96,1.5);
  badges.crop = shadow+
    path('turf','M26 19Q22 8 27 5q5 1 4 8 2-8 7-8 4 3-2 10 5-3 8 0 0 6-13 9Z','#486343')+
    path('orange','M15 22q5-9 13-7 6 2 7 7 2 9-28 21-3 1-3-1 4-12 11-20Z','#86452a')+
    shine('M8 39q7-13 14-19m3-3 4 1M30 12l1-3m6 8 4-1','#ffdc98',.85,1.8)+
    shine('M14 27l5 4m1-10 5 5m-15 8 2 2','#9d492b',.82,1.4);
  badges.sound = round('blue',
    path('cream','M11 19h5l8-7v23l-8-7h-5Z','#496d77',1.4)+
    shine('M28 18q5 5 0 10m4-14q9 9 0 18','#fff1bf',.96,2));
  badges.globe = shadow+
    ellipse(24,23,19,19,'blue','#3f5f6a',1,2)+
    path('turf','M8 20q1-6 8-11l6 2-1 5-5 1-2 4 5 5-2 9q-5-2-7-8Zm21-9 6 2 4 5-8 4-1 5 7 5-4 5-6-6v-9l-3-5Z','#517b5d',1.5)+
    shine('M7 20q4-10 11-12m4-1 5 0M10 30q5 9 12 9','#ddf6c1',.75,1.9);
  badges.trash = shadow+
    path('sage','M9 13h30l-3 25q-1 4-4 4H16q-3 0-4-4Z','#4c594b')+
    box(7,10,34,7,3,'sage','#4c594b')+
    path('wood','M17 10V7q0-2 3-3h8q3 0 3 3v3h-4V8h-6v2Z')+
    shine('M14 22l2 14m7-14v16m10-16-2 14M11 13h22','#d5edd0',.8,2);
  badges.minus = round('sage',path('cream','M13 20h22v8H13Z','#4d6957',1.5));
  badges.dice = shadow+path('cream','M6 13 18 5l20 4 6 9-4 21-17 5L5 32Z')+
    path('orange','m7 16 17 6 19-5-4 22-16 5Z','#855139',1.3)+
    path('wood','m5 17 19 5-1 22-18-11Z','#73503e',1.3)+
    ellipse(17,12,2.6,1.4,'#75543d')+ellipse(25,15,2.7,1.4,'#75543d')+
    ellipse(32,11,2.6,1.4,'#75543d')+ellipse(33,30,2.9,3,'#80483a')+
    ellipse(11,25,2.2,2.5,'#f9dfae')+ellipse(18,34,2.2,2.5,'#f9dfae')+
    shine('m8 15 15 5 17-4','#fff4c8',.9,1.6);
  badges.restart = round('blue',path('cream','M13 15l1-6 4 6q12-5 18 6 5 11-6 16l-3-5q7-3 4-9-4-6-9-4l4 5H12Z','#4d6957',1.35));
  badges.bug = shadow+
    shine('m9 21-6-5m7 10-7 1m9 4-7 7m34-17 6-5m-7 10 7 1m-9 4 7 7M19 14 14 6m15 8 5-8','#745042',1,2.2)+
    ellipse(24,17,9,8,'wood','#65412f',1,2)+
    ellipse(24,28,14,14,'berry','#693e31',1,2)+
    shine('M24 15v24','#713f3b',1,2)+shine('M13 25q2-6 6-7','#ffd2ab',.8,1.5)+
    ellipse(17.5,28,2.7,2.8,'#753f3c')+ellipse(31,23,2.5,2.5,'#753f3c')+
    ellipse(31,33,3.6,3.2,'#753f3c');
  badges.line = path('blue','M2 24 14 13v5h20v-5l12 11-12 11v-5H14v5Z','#3e5662',2.4)
    +shine('M9 23l5-5v3h21','#d4f4ef',.85,2);
  badges.bomb = ellipse(25,28,15,15,'wood','#533734',1,2)
    +path('gold','M22 14v-3h9v4Z','#5d4333',1.2)
    +shine('M28 11q2-6 7-6','#d39a60',1,2)+sparkle(37,7,5)
    +shine('M16 26q2-7 7-8','#ffe5a3',.65,2.5);
  badges.rainbow = path('violet','M24 3 42 13v21L24 46 6 34V13Z','#5c4e69',2)
    +path('blue','M24 3v21L6 13Z','#7d6894',1)+path('berry','M42 13 24 24V3Z','#7d6894',1)
    +path('sage','M6 34 24 24v22Z','#7d6894',1)+path('gold','M24 24 42 34 24 46Z','#7d6894',1)+sparkle(23,22,7);
  badges.combo = path('gold','M27 2 9 27h13l-4 19 21-27H25Z','#925b33',2.2)
    +shine('M25 7 15 23h9','#fff4b3',.96,2);
  const raster={farm:'farm',home:'farm',inventory:'inventory',shop:'shop',ranking:'ranking',settings:'settings',star:'star'};
  return Object.freeze(Object.fromEntries(Object.entries(badges).map(([id,icon]) => [
    id,raster[id]?'assets/ui-painted/'+raster[id]+'.webp':'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><defs>'+defs+'</defs>'+icon+'</svg>')
  ])));
})();
function farmSprite(name, className = 'farm-ui-sprite') {
  const src = farmSpriteData[name];
  return src ? '<img class="'+className+'" src="'+src+'" alt="" aria-hidden="true" draggable="false">' : '';
}
function hydrateFarmSprites() {
  document.querySelectorAll('img[data-farm-sprite]').forEach((img) => {
    const src = farmSpriteData[img.dataset.farmSprite];
    if (src) img.src = src;
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hydrateFarmSprites, {once: true});
else hydrateFarmSprites();