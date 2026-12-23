// Small enamel-style inventory illustrations. All geometry and colors are local constants.
window.IsleIcon=(id,cat)=>{
 const seed=id.startsWith('seed_'),key=id.replace(/^seed_/,'')
 const gold='#ffd47b',mint='#89d6a0',snow='#fff0d0',red='#fa8277',blue='#91d9ee',violet='#bfa3f4',brown='#c38758'
 const path=(d,c=snow)=>'<path d="'+d+'" fill="'+c+'"/>'
 const oval=(x,y,a,b,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'"/>'
 const line=(d,c=snow,w=1.5)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>'
 const leaf=path('M16 12Q4 12 5 3Q16 2 16 12M16 11Q17 1 27 4Q25 12 16 11',mint)
 const stem=line('M16 27V9',mint,2.5)
 const fruit=c=>oval(16,19,11,10,c)+leaf+oval(11,16,2,2,snow)
 const bottle=c=>path('M12 4H20V12Q32 19 23 28H9Q0 19 12 12Z','#d6f4fa')+path('M8 18Q12 20 17 18T24 18Q26 23 22 26H10Q6 23 8 18',c)+path('M11 3H21V7H11Z',brown)+oval(11,21,1.5,2,snow)
 const petals=c=>Array.from({length:5},(_,i)=>'<g transform="rotate('+i*72+' 16 15)">'+oval(16,8,5,6,c)+'</g>').join('')+oval(16,15,4,4,gold)
 const grain=c=>stem+[0,6,12].map(i=>'<g transform="translate(0 '+i+')">'+path('M16 12Q9 12 8 5Q15 5 16 12M16 12Q23 12 24 5Q17 5 16 12',c)+'</g>').join('')
 const icons={
  tomato:fruit(red),apple:fruit('#e74d58'),pumpkin:fruit('#f6a245')+oval(16,19,5,10,gold),
  berry:oval(11,17,7,7,violet)+oval(22,16,6,6,red)+oval(17,23,7,7,'#b55194')+leaf,
  wheat:grain(gold),rice:grain(snow),herb:stem+leaf+path('M16 22Q5 22 5 14Q14 14 16 22M16 22Q26 21 27 14Q18 14 16 22',mint),
  tulip:stem+path('M6 5L12 9L16 3L20 9L26 5Q26 20 16 20T6 5',red),
  bloom:petals('#f6acc6'),lotus:petals('#f8ccdc'),cotton:stem+oval(16,10,7,7,snow)+oval(10,16,6,6,snow)+oval(22,16,6,6,snow),
  wood:path('M4 17L20 4Q29 2 29 13L14 28Z',brown)+oval(9,22,6,7,gold)+oval(9,22,3,4,brown)+line('M12 15L23 7',gold),
  crystal:path('M4 13L10 4H23L29 13L16 29Z',violet)+path('M4 13L15 5L12 13L16 29Z',snow)+path('M20 13L16 29L29 13Z','#8266ce'),
  potion:bottle(red),salve:bottle(mint),milk:bottle(snow),perfume:bottle(violet),resin:bottle(gold),maple:bottle(brown),
  tea:path('M3 12H23Q24 28 13 28T3 12',mint)+oval(13,12,10,3,brown)+line('M24 13C33 13 29 22 22 21M11 7Q8 5 12 2M18 8Q15 5 18 3'),
  bun:oval(16,17,14,9,'#eda453')+line('M11 10L8 16M18 9L15 15M25 11L22 17',snow,2.6),
  cookie:path('M16 2L20 11L30 12L22 19L25 29L16 24L7 29L10 19L2 12L12 11Z',gold)+oval(16,16,4,4,brown),
  rocket:path('M8 10L23 3L28 4L27 11L20 24L8 10',red)+line('M10 22L4 28M14 10L22 18',gold,3),
  egg:oval(16,17,10,13,snow)+oval(13,12,3,4,'white'),pearl:oval(16,16,11,11,'#dfd8f8')+oval(12,12,4,4,'white'),
  shell:path('M13 28L3 15Q4 3 16 5Q29 3 29 15L19 28Z','#ffa797')+line('M10 9L15 24M21 9L17 24'),
  night_shroom:oval(16,21,5,8,snow)+path('M2 18Q5 3 16 3Q29 4 30 18Z',violet)+oval(12,10,3,3,snow),
  flour:path('M10 3H22L20 9Q32 20 24 28H8Q0 20 12 9Z',snow)+line('M10 10H22M16 14V24M11 16L16 21L21 16',brown,2),
  butter:path('M4 11L19 6L28 11V22L14 27L4 22Z',gold)+path('M4 11L19 6L28 11L14 16Z',snow),
  ashes:path('M3 25L7 16L13 15L18 9L26 17L29 25Z','#8394ae'),
  fish:oval(14,16,11,8,({fish_salmon:red,fish_koi:gold,fish_dragon:violet,fish_bass:mint})[id]||blue)+path('M21 16L30 8V24Z',blue)+oval(9,15,2,2,'#294059'),
  dish:path('M3 14H29Q27 28 16 28T3 14',blue)+oval(16,14,13,5,snow)+oval(16,14,10,3,id.includes('berry')?violet:id.includes('tomato')?red:gold)+line('M11 7Q8 5 12 2M18 8Q15 5 18 3'),
  life:path('M16 28L4 16C-2 6 10 0 16 9C22 0 34 6 28 16Z',red),
  energy:path('M17 2L6 18H14L12 30L26 12H18L21 2Z',gold),
  health:path('M11 3H21V11H29V21H21V29H11V21H3V11H11Z',mint),
  cold:line('M16 2V30M4 9L28 23M4 23L28 9M12 5L16 9L20 5M12 27L16 23L20 27',blue,2.6),
  mood:oval(16,16,13,13,gold)+line('M10 18Q16 26 22 18M11 11V14M21 11V14','#70432a',2.3),
  coin:oval(16,16,13,13,gold)+oval(16,16,9,9,'#d9933b')+path('M16 8L22 16L16 24L10 16Z',gold),
  hammer:path('M6 25L19 10L23 13L10 29Z',brown)+path('M8 9L15 2L30 15L23 22Z',gold)+path('M12 12L19 5L26 11L19 18Z',red),
  star_ingot:path('M4 21L10 11H24L28 21L20 26H8Z','#98c7e8')+path('M10 11H24L20 18H8Z','#e2f6ff')+path('M16 12L17.6 15.5L21 16L18 18.2L19 22L16 19.8L13 22L14 18.2L11 16L14.4 15.5Z',gold),
  ice_flower:petals('#96ecff')+oval(16,15,4,4,'#fff8e6'),
  amber_gem:oval(16,17,10,12,'#f29b38')+oval(14,14,5,6,'#ffdc82')+oval(18,19,2.5,2.5,'#7d3e14'),
  bottle:bottle(gold)+path('M13 15H19V23H13Z','#fff2d1'),
  treasure_map:path('M4 7L12 5L20 8L28 5V24L20 27L12 24L4 27Z','#f5dfb0')+line('M9 12Q16 17 23 13',brown,1.6)+line('M20 16L24 20M24 16L20 20',red,2),
  dish_pudding:path('M7 22Q7 12 16 12Q25 12 25 22Z','#f7d27a')+path('M9 14Q16 9 23 14Q20 17 16 15Q12 17 9 14Z','#a65329')+oval(16,23,12,4,snow),
  dish_pancake_tower:oval(16,22,11,4,'#d98b3a')+oval(16,18,10,4,'#e8a24c')+oval(16,14,9,4,'#f0b860')+oval(16,11,4,3,'#9e4822'),
  dish_pasta:path('M4 16H28Q26 27 16 27T4 16',snow)+oval(16,16,11,5,'#f0d486')+oval(12,15,3,2,violet)+oval(20,16,3,2,mint),
  dish_millefeuille:path('M5 18H27V24H5Z','#e8a956')+path('M6 14H26V18H6Z',snow)+path('M5 10H27V14H5Z','#e8a956')+oval(12,9,3,3,red)+oval(20,9,3,3,violet),
  dish_seafood_pot:path('M5 15H27Q27 27 16 27T5 15','#c96c3b')+oval(16,15,11,4,'#f2c56b')+oval(12,14,3.5,2.5,red)+oval(20,14,3.5,2.5,blue),
  dish_wine_fish:oval(16,18,13,6,snow)+oval(15,17,9,4,'#9e324a')+oval(19,16,3,2,gold),
  dish_souffle:path('M8 15H24L22 26H10Z',snow)+oval(16,14,8.5,6.5,'#f7cf79')+oval(14,11,2.5,1.5,snow),
  dish_brandy_crab:oval(16,19,13,6,gold)+oval(16,17,9,5,red)+oval(12,16,2.5,2,snow),
  dish_cheese_tart:oval(16,19,12,7,'#e3a14b')+oval(16,17,9,5,'#fff4d4')+oval(13,16,3,3,red)+oval(19,17,3,3,violet),
  dish_truffle_soup:path('M4 15H28Q26 27 16 27T4 15','#3d4f63')+oval(16,15,11,4,'#c2a582')+oval(16,15,4,2,violet),
  dish_mystery:path('M4 15H28Q26 27 16 27T4 15','#4b3b5c')+oval(16,15,11,4,'#8c59b8')+oval(12,12,2.5,2.5,'#b8ff85')+oval(20,11,2,2,'#ff8cc6'),
  bait:oval(16,17,9,9,violet)+path('M16 4L19 11L26 12L20 17L22 24L16 20L10 24L12 17L6 12L13 11Z',gold)
 }
 let art=icons[key]||icons[cat]||icons.crystal
 if(seed)art=path('M4 3H28V29H4Z','#ffedbf')+path('M4 3H28V8H4ZM4 26H28V29H4Z','#cd8856')+'<g transform="translate(6 6.5) scale(.62)">'+art+'</g>'
 return '<svg viewBox="0 0 32 32" aria-hidden="true" stroke="#34263845" stroke-width=".55" stroke-linejoin="round" stroke-linecap="round">'+art+'</svg>'
}
